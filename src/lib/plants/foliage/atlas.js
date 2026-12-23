// The pictures of the twigs, drawn by the graphics card when the first trees are made (some 20 ms), from the models in twigs.js; no photograph anywhere. Twenty
// variants, each from the side (even cells) and from its tip (odd cells), 256 px a cell: one picture holds colour and outline, the other the way
// a leaf faces, how open to the sky a spot is and how much light comes through. Drawn at twice the size and brought down, so the outlines are soft;
// between the leaves lies the leaves' own mean colour, so far off no pale edge shows.
import { BufferGeometry, Color, DepthTexture, Float32BufferAttribute, GLSL3, LinearFilter, LinearMipmapLinearFilter, Mesh, NoBlending, OrthographicCamera, Scene, ShaderMaterial, DoubleSide, UnsignedByteType, Vector3, Vector4, WebGLRenderTarget } from 'three';
import { twig } from './twigs.js';

export const COLS = 8, ROWS = 5, CELL = 256, CELLS = COLS * ROWS;
const kept = new WeakMap();
const drawTwig = () => new ShaderMaterial({ glslVersion: GLSL3, side: DoubleSide, blending: NoBlending, uniforms: { uBox: { value: new Vector4() }, uTop: { value: 0 } },
  vertexShader: `in vec3 color; in vec2 aShade; uniform vec4 uBox; uniform float uTop; out vec3 vN, vC; out vec2 vU, vS;
    void main() { vU = uv; vC = color; vS = aShade; float w = uBox.x, h = (position.y - uBox.y) / (uBox.z - uBox.y) * 2.0 - 1.0;
      if (uTop > 0.5) { vN = vec3(normal.x, -normal.z, normal.y); gl_Position = vec4(position.x / w * 0.95, -position.z / w * 0.95, -h * 0.9, 1.0); }
      else { vN = vec3(normal.z, normal.y, -normal.x); gl_Position = vec4(position.z / w * 0.95, h * 0.95, position.x / w * 0.9, 1.0); } }`,
  fragmentShader: `precision highp float; in vec3 vN, vC; in vec2 vU, vS; layout(location = 0) out vec4 oC; layout(location = 1) out vec4 oN;
    void main() { vec3 n = normalize(vN), c = vC; float leaf = step(vU.x, 1.5), back = step(n.z, 0.0); n = mix(n, -n, back); float x = abs(vU.x);
      float rib = leaf * smoothstep(0.13, 0.03, x) * step(0.005, vU.y), side = leaf * smoothstep(0.75, 1.0, sin((vU.y - x * 0.35) * 44.0)) * (1.0 - x);
      c *= 1.0 + 0.45 * rib + 0.12 * side - 0.3 * leaf * x * x; c = mix(c, vec3(dot(c, vec3(0.4))) * vec3(1.05, 1.22, 0.72) * 1.25, back * 0.45 * step(0.9, vS.y));
      oC = vec4(sqrt(c), 1.0); oN = vec4(n.xy * 0.5 + 0.5, vS.x, vS.y * (1.0 - 0.5 * rib)); }` });
const bringDown = () => new ShaderMaterial({ glslVersion: GLSL3, blending: NoBlending, depthTest: false, depthWrite: false, uniforms: { tC: { value: null }, tN: { value: null }, tD: { value: null }, uDeep: { value: new Float32Array(COLS) }, uMean: { value: Array.from({ length: COLS }, () => new Vector3()) } },
  vertexShader: 'out vec2 vU; void main() { vU = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  // each leaf darkens what lies close behind it, most of all below it: so every leaf stands out from the next one, light on dark, as in the photos
  fragmentShader: `precision highp float; precision highp sampler2D; uniform sampler2D tC, tN, tD; uniform float uDeep[${COLS}]; uniform vec3 uMean[${COLS}]; in vec2 vU; layout(location = 0) out vec4 oC; layout(location = 1) out vec4 oN;
    void main() { ivec2 p = ivec2(gl_FragCoord.x, vU.y * ${CELL}.0) * 2; vec4 c = vec4(0.0), n = vec4(0.0); for (int j = 0; j < 2; j++) for (int i = 0; i < 2; i++) { vec4 k = texelFetch(tC, p + ivec2(i, j), 0); c += vec4(k.rgb, 1.0) * k.a; n += texelFetch(tN, p + ivec2(i, j), 0) * k.a; }
      int col = int(vU.x * ${COLS}.0); vec3 m = uMean[col];
      if (c.a > 0.0) { float here = 1.0; for (int j = 0; j < 2; j++) for (int i = 0; i < 2; i++) here = min(here, texelFetch(tD, p + ivec2(i, j), 0).r); float dark = 0.0, all = 0.0; int x0 = col * ${CELL * 2}, x1 = x0 + ${CELL * 2 - 1};
        for (int k = 0; k < 24; k++) { float a = float(k) * 2.39996, r = 2.5 + 15.0 * sqrt(float(k) / 24.0); ivec2 q = p + ivec2(vec2(cos(a), sin(a) + 0.35) * r); q.x = clamp(q.x, x0, x1); q.y = clamp(q.y, 0, ${CELL * 2 - 1}); float dz = (here - texelFetch(tD, q, 0).r) * uDeep[col], w = 1.0 - 0.5 * r / 18.0; dark += w * smoothstep(0.003, 0.018, dz); all += w; }
        float ao = 1.0 - dark / all; ao *= ao; c.rgb *= mix(0.5, 1.12, ao); n.z *= mix(0.12, 1.15, ao); n.w *= mix(0.35, 1.0, ao); } oC = c.a > 0.0 ? vec4(c.rgb / c.a, c.a / 4.0) : vec4(m, 0.0); oN = c.a > 0.0 ? n / c.a : vec4(0.5, 0.5, 0.6, 0.6); }` });
export function atlas(renderer) {
  if (kept.has(renderer)) return kept.get(renderer);
  const W = COLS * CELL, H = ROWS * CELL, rt = new WebGLRenderTarget(W, H, { count: 2, type: UnsignedByteType, depthBuffer: false, generateMipmaps: true, minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter }), big = new WebGLRenderTarget(W * 2, CELL * 2, { count: 2, type: UnsignedByteType, generateMipmaps: false, minFilter: LinearFilter, depthTexture: new DepthTexture(W * 2, CELL * 2) });
  const ext = [], cam = new OrthographicCamera(), sc = new Scene(), m = drawTwig(), d = bringDown(), full = new Mesh(new BufferGeometry().setAttribute('position', new Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)), d), mesh = new Mesh(new BufferGeometry(), m); full.frustumCulled = mesh.frustumCulled = false; sc.matrixWorldAutoUpdate = false;
  const was = { t: renderer.getRenderTarget(), a: renderer.autoClear, c: renderer.getClearAlpha(), s: renderer.shadowMap.autoUpdate, n: renderer.shadowMap.needsUpdate, col: renderer.getClearColor(new Color()) };
  renderer.autoClear = false; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = false; renderer.setClearColor(0x000000, 0);
  for (let row = 0; row < ROWS; row++) {
    renderer.setRenderTarget(big); renderer.clear(); sc.add(mesh);
    for (let c = 0; c < COLS; c++) { const i = (row * COLS + c) >> 1, T = twig(i); ext[i] = new Vector4(T.w, T.y0, T.y1, 0); mesh.geometry = T.geometry; m.uniforms.uBox.value.copy(ext[i]); m.uniforms.uTop.value = c & 1; d.uniforms.uDeep.value[c] = (c & 1 ? (T.y1 - T.y0) / 0.9 : 2 * T.w / 0.9); m.uniformsNeedUpdate = true; d.uniforms.uMean.value[c].set(...T.mean.map((v) => Math.sqrt(v * 0.8))); big.viewport.set(c * CELL * 2, 0, CELL * 2, CELL * 2); big.scissor.copy(big.viewport); big.scissorTest = true; renderer.setRenderTarget(big); renderer.render(sc, cam); }
    big.viewport.set(0, 0, W * 2, CELL * 2); big.scissorTest = false; sc.remove(mesh); sc.add(full); d.uniforms.tC.value = big.textures[0]; d.uniforms.tN.value = big.textures[1]; d.uniforms.tD.value = big.depthTexture; rt.viewport.set(0, row * CELL, W, CELL); renderer.setRenderTarget(rt); renderer.render(sc, cam); sc.remove(full);
  }
  renderer.setRenderTarget(was.t); renderer.autoClear = was.a; renderer.shadowMap.autoUpdate = was.s; renderer.shadowMap.needsUpdate = was.n; renderer.setClearColor(was.col, was.c); big.depthTexture.dispose(); big.dispose(); m.dispose(); d.dispose(); full.geometry.dispose(); for (let i = 0; i < CELLS / 2; i++) twig(i).geometry.dispose();
  const out = { colour: rt.textures[0], face: rt.textures[1], ext, rt }; kept.set(renderer, out); return out;
}

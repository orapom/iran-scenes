// The barks of the trees, drawn by the graphics card when the trees are made (some milliseconds), by rule and without any photograph. One picture is 0.5 m
// round the trunk by 1 m up it, a millimetre to the point: one holds the colour, the other the relief (which way each spot faces, how deep it lies).
// Pine: scaly plates of 4 by 8 cm, grey on their backs, ruddy where they flaked, between dark furrows (commons-45); mulberry and locust: long ridges that part and
// meet, cracks of 1 to 2 cm (ammi-31, spring-00); today's oranges: smooth, grey, fine lines, blots of lichen (commons-02, -20); the old ones of 1891: the
// same with shallow broken cracks (kitlv-81839); cypress: long fibrous strips; eucalyptus: pale, peeling in sheets; plane: cream, olive and grey-brown plates, flaking.
import { BufferGeometry, Color, Float32BufferAttribute, GLSL3, LinearFilter, LinearMipmapLinearFilter, Mesh, NoBlending, OrthographicCamera, RepeatWrapping, Scene, ShaderMaterial, SRGBColorSpace, UnsignedByteType, WebGLRenderTarget, Group, MeshLambertMaterial, PlaneGeometry } from 'three';
import { shared, dress } from './stage.js';

export const meta = {
  id: 'shared/barks', name: { fa: 'پوست درختان', en: 'Barks of the trees' }, kind: 'prop', place: 'shared', made: 'code',
  size: { w: 6.6, d: 0.1, h: 2 }, sources: ['src/lib/plants/README.md'], budget: { tris: 14, textures: 14 },
};
const KIND = { pine: 0, broadleaf: 1, orange: 2, oldorange: 3, cypress: 4, eucalyptus: 5, plane: 6 }, W = 512, H = 1024;
const FRAG = `precision highp float; uniform int uKind; in vec2 vU; layout(location = 0) out vec4 oC; layout(location = 1) out vec4 oN;
  vec2 h2(vec2 p) { vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy); }
  // noise and cells that close on themselves after per steps
  float vn(vec2 p, vec2 per) { vec2 i = floor(p), f = p - i; f = f * f * (3.0 - 2.0 * f); vec2 a = mod(i, per), b = mod(i + 1.0, per); return mix(mix(h2(a).x, h2(vec2(b.x, a.y)).x, f.x), mix(h2(vec2(a.x, b.y)).x, h2(b).x, f.x), f.y); }
  float fb(vec2 u, vec2 k) { return vn(u * k, k) * 0.5 + vn(u * k * 2.0 + 0.3, k * 2.0) * 0.27 + vn(u * k * 4.0 + 0.7, k * 4.0) * 0.15 + vn(u * k * 8.0, k * 8.0) * 0.08; }
  // cells: x the way to the nearest edge, y the cell's own number, zw its middle seen from here
  vec4 cells(vec2 p, vec2 per) { vec2 n = floor(p), f = p - n, mg, mr; float md = 9.0; vec2 who;
    for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 g = vec2(i, j), r = g + 0.12 + 0.76 * h2(mod(n + g, per) + 7.0) - f; float d = dot(r, r); if (d < md) { md = d; mr = r; mg = g; who = mod(n + g, per); } }
    md = 9.0; for (int j = -2; j <= 2; j++) for (int i = -2; i <= 2; i++) { vec2 g = mg + vec2(i, j), r = g + 0.12 + 0.76 * h2(mod(n + g, per) + 7.0) - f; if (dot(mr - r, mr - r) > 1e-5) md = min(md, dot(0.5 * (mr + r), normalize(r - mr))); }
    return vec4(md, h2(who + 3.0).x, mr); }
  // furrows that run up the trunk, wander, part and meet: two families of lines over each other. x: the way to the nearest (1 = from line to line), y: a slow tone
  vec2 ridges(vec2 u, float n, float wide) { float a = (vn(u * vec2(6.0, 5.0), vec2(6.0, 5.0)) - 0.5) * 2.0 * wide + (vn(u * vec2(14.0, 17.0), vec2(14.0, 17.0)) - 0.5) * 0.55, b = (vn(u * vec2(7.0, 4.0) + 0.5, vec2(7.0, 4.0)) - 0.5) * 2.0 * wide + (vn(u * vec2(15.0, 19.0) + 0.5, vec2(15.0, 19.0)) - 0.5) * 0.55, d1 = 0.5 - abs(fract(u.x * n + a) - 0.5), d2 = 0.5 - abs(fract(u.x * (n - 2.0) + 0.37 + b) - 0.5); d2 += 0.12 * smoothstep(0.4, 0.6, vn(u * vec2(9.0, 6.0) + 0.2, vec2(9.0, 6.0)));
    return vec2(min(d1, d2), vn(u * vec2(12.0, 5.0) + 0.4, vec2(12.0, 5.0))); }
  // the height in metres of a spot, and what its colour is made from: how much crack, the plate's own number, how much flaked
  float shape(vec2 u, out vec3 k) { k = vec3(0.0);
    vec2 w1 = vec2(vn(u * vec2(8.0, 12.0), vec2(8.0, 12.0)), vn(u * vec2(8.0, 12.0) + 0.5, vec2(8.0, 12.0))) - 0.5, w2 = vec2(vn(u * vec2(40.0, 60.0), vec2(40.0, 60.0)), vn(u * vec2(40.0, 60.0) + 0.5, vec2(40.0, 60.0))) - 0.5; float fine = fb(u, vec2(64.0, 96.0)), low = fb(u, vec2(3.0, 4.0));
    if (uKind == 0) { vec2 P = vec2(13.0, 9.0); vec4 s = cells(u * vec2(34.0, 34.0) + w2 * 0.9, vec2(34.0)); vec2 r = ridges(u, 11.0, 0.95); vec4 c = cells(u * P + w1 * vec2(1.2, 0.9) + w2 * vec2(0.5, 0.35), P); float w = 0.015 + 0.075 * low, x = min(r.x + 0.025 * w2.x, c.x * 0.9 + 0.02), pl = smoothstep(w, w + 0.1, x); k = vec3(1.0 - pl, c.y, step(0.6, s.y) * smoothstep(0.03, 0.08, s.x));
      return pl * (0.0055 + 0.003 * c.y - 0.003 * c.w * (c.y - 0.2) + 0.0014 * k.z) + 0.0018 * fine + 0.004 * smoothstep(0.0, 0.4, x); }
    if (uKind == 1) { vec2 r = ridges(u, 13.0, 1.25); float w = 0.03 + 0.11 * low, x = r.x + 0.06 * w2.x, q = smoothstep(w, w + 0.17, x), br = smoothstep(0.6, 0.68, vn(u * vec2(34.0, 22.0) + w2, vec2(34.0, 22.0))), cut = smoothstep(0.045, 0.0, abs(vn(u * vec2(20.0, 26.0) + w1, vec2(20.0, 26.0)) - 0.5)) * step(0.45, low); k = vec3(max(1.0 - q, 0.6 * cut), r.y, br * q);
      return q * (0.009 + 0.0025 * r.y) - 0.002 * br * q - 0.0025 * cut * q + 0.0024 * fine + 0.001 * vn(u * vec2(110.0, 14.0), vec2(110.0, 14.0)); }
    if (uKind == 2) { vec2 P = vec2(9.0, 4.0); vec4 c = cells(u * P + w1 * vec2(1.5, 0.4) + w2 * vec2(0.3, 0.05), P); float open = smoothstep(0.5, 0.66, low + (w1.y) * 0.3), cr = open * (1.0 - smoothstep(0.012, 0.05, c.x)), wart = smoothstep(0.86, 0.95, vn(u * vec2(70.0, 90.0), vec2(70.0, 90.0))); k = vec3(cr * 0.8, 0.5, wart);
      return -0.0018 * cr + 0.0006 * wart + 0.0008 * fine + 0.0005 * vn(u * vec2(90.0, 9.0) + w1 * 2.0, vec2(90.0, 9.0)) + 0.002 * low; }
    if (uKind == 3) { vec2 P = vec2(13.0, 7.0); vec4 c = cells(u * P + w1 * vec2(1.6, 0.7) + w2 * vec2(0.5, 0.2), P); float open = smoothstep(0.34, 0.6, low + w1.x * 0.5), cr = open * (1.0 - smoothstep(0.02, 0.1, c.x)); k = vec3(cr, c.y, 0.0);
      return -0.0042 * cr + 0.0014 * c.y * open + 0.0014 * fine + 0.0007 * vn(u * vec2(80.0, 12.0) + w1 * 2.0, vec2(80.0, 12.0)) + 0.003 * low; }
    if (uKind == 4) { vec2 P = vec2(20.0, 3.0); vec4 c = cells(u * P + vec2(w1.x * 2.0 + 1.2 * sin(u.y * 6.2832 + 1.0), w1.y * 0.3) + w2 * vec2(0.4, 0.02), P); float r = smoothstep(0.02, 0.2, c.x), fib = vn(u * vec2(130.0, 8.0) + vec2(w1.x * 9.0, 0.0), vec2(130.0, 8.0)); k = vec3(1.0 - r, c.y, fib);
      return r * (0.004 + 0.003 * c.y) + 0.0016 * fib + 0.0006 * fine; }
    if (uKind == 6) { float a = fb(u + 0.17, vec2(5.0, 6.0)) + 0.5 * w1.y + 0.05 * w2.x, p = smoothstep(0.45, 0.46, a), q = smoothstep(0.58, 0.59, a); k = vec3(max(smoothstep(0.018, 0.0, abs(a - 0.455)), smoothstep(0.018, 0.0, abs(a - 0.585))) * 0.6, p * 0.5 + q * 0.5, 0.0); return 0.0022 * p + 0.0022 * q + 0.0006 * fine + 0.0006 * low; }
    { float a = low + 0.35 * w1.x + 0.1 * w2.x + 0.12 * vn(u * vec2(12.0, 2.0), vec2(12.0, 2.0)), p = smoothstep(0.50, 0.515, a), q = smoothstep(0.62, 0.63, a); k = vec3(smoothstep(0.03, 0.0, abs(a - 0.5)) * 0.5, p * 0.5 + q * 0.5, 0.0); return 0.0016 * p + 0.0014 * q + 0.0005 * fine + 0.0004 * vn(u * vec2(60.0, 7.0), vec2(60.0, 7.0)); } }
  void main() { vec3 k, t; vec2 u = vU, e = vec2(1.0 / ${W}.0, 1.0 / ${H}.0); float h = shape(u, k), dx = (shape(u + vec2(e.x, 0.0), t) - shape(u - vec2(e.x, 0.0), t)) / (2.0 * e.x * 0.5), dy = (shape(u + vec2(0.0, e.y), t) - shape(u - vec2(0.0, e.y), t)) / (2.0 * e.y);
    float m = fb(u + 0.31, vec2(4.0, 5.0)), g = vn(u * vec2(180.0, 260.0), vec2(180.0, 260.0)), v = fb(u, vec2(24.0, 30.0)); vec3 c;
    if (uKind == 0) { c = mix(vec3(0.36, 0.30, 0.235), vec3(0.43, 0.395, 0.34), smoothstep(0.35, 0.65, m)) * (0.72 + 0.5 * k.y); c = mix(c, vec3(0.40, 0.255, 0.165), 0.5 * k.z * smoothstep(0.45, 0.6, v)); c = mix(c, vec3(0.155, 0.125, 0.098), k.x * 0.78); }
    else if (uKind == 1) { c = mix(vec3(0.255, 0.22, 0.175), vec3(0.345, 0.32, 0.275), smoothstep(0.3, 0.7, m)) * (0.75 + 0.45 * k.y); c = mix(c, vec3(0.26, 0.185, 0.125), 0.6 * k.z); c = mix(c, vec3(0.085, 0.068, 0.052), k.x * 0.9); }
    else if (uKind == 2) { c = mix(vec3(0.145, 0.118, 0.088), vec3(0.225, 0.195, 0.155), smoothstep(0.3, 0.7, m)); c *= 0.9 + 0.3 * k.z; c = mix(c, vec3(0.09, 0.075, 0.058), k.x); }
    else if (uKind == 3) { c = mix(vec3(0.235, 0.205, 0.165), vec3(0.35, 0.325, 0.275), smoothstep(0.3, 0.7, m)) * (0.86 + 0.28 * k.y); c = mix(c, vec3(0.085, 0.07, 0.054), k.x * 0.85); }
    else if (uKind == 4) { c = mix(vec3(0.27, 0.185, 0.125), vec3(0.345, 0.285, 0.225), smoothstep(0.3, 0.65, m)) * (0.66 + 0.4 * k.y + 0.3 * k.z); c = mix(c, vec3(0.08, 0.055, 0.04), k.x * 0.8); }
    else if (uKind == 6) { c = mix(vec3(0.60, 0.575, 0.45), mix(vec3(0.40, 0.395, 0.29), vec3(0.285, 0.255, 0.205), step(0.75, k.y)), step(0.25, k.y)); c = mix(c, vec3(0.17, 0.14, 0.11), k.x); }
    else { c = mix(vec3(0.52, 0.465, 0.38), mix(vec3(0.42, 0.375, 0.31), vec3(0.335, 0.265, 0.20), step(0.75, k.y)), step(0.25, k.y)); c = mix(c, vec3(0.16, 0.12, 0.09), k.x); }
    // lichen: pale grey-green blots with a ragged rim, on oranges mostly
    float li = uKind == 2 ? 0.625 : uKind == 3 ? 0.60 : uKind == 1 ? 0.655 : 9.0; c = mix(c, (uKind == 2 ? vec3(0.34, 0.345, 0.28) : vec3(0.475, 0.485, 0.40)) * (0.75 + 0.5 * v), 0.62 * smoothstep(li, li + 0.045, fb(u + 0.63, vec2(9.0, 12.0)) + 0.12 * (g - 0.5)) * (1.0 - k.x));
    c *= (0.82 + 0.36 * g) * (0.86 + 0.28 * v); vec3 n = normalize(vec3(-dx, -dy, 1.0)); oC = vec4(c, 1.0); oN = vec4(n * 0.5 + 0.5, 1.0); }`;
const kept = new WeakMap();
export function barkOf(renderer, kind) {
  if (!kept.has(renderer)) kept.set(renderer, new Map()); const M = kept.get(renderer); if (M.has(kind)) return M.get(kind);
  const rt = new WebGLRenderTarget(W, H, { count: 2, type: UnsignedByteType, depthBuffer: false, generateMipmaps: true, minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter, wrapS: RepeatWrapping, wrapT: RepeatWrapping, anisotropy: 8 }); rt.textures[0].colorSpace = SRGBColorSpace;
  const m = new ShaderMaterial({ glslVersion: GLSL3, blending: NoBlending, depthTest: false, depthWrite: false, uniforms: { uKind: { value: KIND[kind] } }, vertexShader: 'out vec2 vU; void main() { vU = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: FRAG });
  const full = new Mesh(new BufferGeometry().setAttribute('position', new Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)), m), sc = new Scene(), was = [renderer.getRenderTarget(), renderer.shadowMap.autoUpdate, renderer.shadowMap.needsUpdate, renderer.getClearAlpha(), renderer.getClearColor(new Color())]; full.frustumCulled = false; sc.add(full);
  renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = false; renderer.setRenderTarget(rt); renderer.render(sc, new OrthographicCamera()); renderer.setRenderTarget(was[0]); renderer.shadowMap.autoUpdate = was[1]; renderer.shadowMap.needsUpdate = was[2]; renderer.setClearColor(was[4], was[3]);
  m.dispose(); full.geometry.dispose(); const out = { colour: rt.textures[0], relief: rt.textures[1] }; M.set(kind, out); return out;
}
// the barks side by side, for the part viewer
export function build(ctx) {
  const S = shared(ctx), G = new Group(); Object.keys(KIND).forEach((k, i) => { const b = barkOf(S.renderer, k), g = new PlaneGeometry(0.9, 2), u = g.attributes.uv; for (let j = 0; j < 4; j++) u.setXY(j, u.getX(j) * 1.8, u.getY(j) * 2); const m = new Mesh(g, dress(S, new MeshLambertMaterial({ map: b.colour, normalMap: b.relief }), { key: 'bark-shown' })); m.position.set((i - 3) * 0.95, 1, 0); G.add(m); }); return G;
}

// The limestone's surface, drawn once by the graphics card into two tiling textures.
//   grain: broken rock with no direction: chips and flakes, each a small tilted plane that ends in a sharp step, pits of every size gathered
//          in patches, grit; no lines drawn on it.
//   beds:  26 m along x 13 m up: courses of blocks that jut out or stand back, a shadow under every ledge, joints that gape here and there.
// r, g: slope of the relief along u and v; b: how open a point lies (hollows and the foot of an overhang dark, about 0.55 on the flat);
// a: grain: a patchy noise for colours; beds: which block (its shade).
import { WebGLRenderTarget, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping, Scene, OrthographicCamera, Mesh, PlaneGeometry, ShaderMaterial, NoBlending, NoColorSpace } from 'three';

const NOISE = /* glsl */`
uvec2 pc(uvec2 v){ v = v * 1664525u + 1013904223u; v.x += v.y * 1664525u; v.y += v.x * 1664525u; v ^= v >> 16u; v.x += v.y * 1664525u; v.y += v.x * 1664525u; return v ^ (v >> 16u); }
vec2 h2(vec2 p, vec2 per, float s){ p = mod(p, per); return vec2(pc(uvec2(p) + uvec2(uint(s) * 131u, uint(s) * 977u))) / 4294967295.0; }
float vn(vec2 p, vec2 per, float s){ p *= per; vec2 i = floor(p), f = fract(p); f = f*f*f*(f*(f*6.0-15.0)+10.0);
  return mix(mix(h2(i, per, s).x, h2(i + vec2(1,0), per, s).x, f.x), mix(h2(i + vec2(0,1), per, s).x, h2(i + vec2(1,1), per, s).x, f.x), f.y); }
float vn(vec2 p, float per, float s){ return vn(p, vec2(per), s); }
float fb(vec2 p, vec2 per, float s, int o){ float a = 0.5, r = 0.0; for (int i = 0; i < 6; i++) { if (i >= o) break; r += a * vn(p, per, s + float(i)); per *= 2.0; a *= 0.5; } return r; }
// chips: every cell a tilted plane, so that neighbours meet in a step
float chips(vec2 p, vec2 per, float s, float tilt){ p *= per; vec2 i = floor(p), f = fract(p); float a = 9.0, r = 0.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(x, y), h = h2(i + g, per, s), d = f - g - h; float q = dot(d, d); if (q < a) { a = q; vec2 k = h2(i + g, per, s + 50.0); r = 0.45 * (k.x - 0.5) + tilt * dot(d, vec2(cos(k.y * 6.283), sin(k.y * 6.283))); } }
  return r; }
// pits: round hollows, few large and many small
float pits(vec2 p, vec2 per, float s, float part){ p *= per; vec2 i = floor(p), f = fract(p); float r = 0.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(x, y), h = h2(i + g, per, s), k = h2(i + g, per, s + 7.0); if (k.x > part) continue; vec2 d = f - g - h; d.x *= 0.6 + 0.8 * k.y; float R = 0.12 + 0.34 * k.y * k.y; r = max(r, smoothstep(R, R * 0.45, length(d)) * (0.4 + k.y)); }
  return r; }`;
const GRAIN = /* glsl */`
float HT(vec2 p){
  vec2 w = p + 0.030 * (vec2(vn(p, 9.0, 40.0), vn(p, 9.0, 41.0)) - 0.5) + 0.012 * (vec2(vn(p, 37.0, 42.0), vn(p, 37.0, 43.0)) - 0.5) + 0.005 * (vec2(vn(p, 90.0, 44.0), vn(p, 90.0, 45.0)) - 0.5);
  float worn = smoothstep(0.47, 0.66, vn(p, 4.0, 46.0) * 0.6 + vn(p, 9.0, 47.0) * 0.4), pt = smoothstep(0.42, 0.68, vn(p, 5.0, 48.0) * 0.6 + vn(p, 13.0, 49.0) * 0.4);
  float h = 0.55 * (fb(p, vec2(5.0), 1.0, 6) - 0.5);
  h += mix(0.012, 0.16, worn) * chips(w, vec2(6.0), 60.0, 1.5) + mix(0.012, 0.10, worn) * chips(w, vec2(15.0), 61.0, 1.5) + mix(0.012, 0.055, worn) * chips(w, vec2(41.0), 62.0, 1.5);
  h -= pt * (0.13 * pits(w, vec2(11.0), 70.0, 0.4) + 0.08 * pits(w, vec2(27.0), 71.0, 0.5)) + (0.25 + 0.75 * pt) * 0.045 * pits(w, vec2(70.0), 72.0, 0.45) + 0.02 * pits(p, vec2(150.0), 73.0, 0.5);
  return h + 0.11 * (fb(p, vec2(70.0), 80.0, 4) - 0.5);
}
float openness(vec2 p, float h){ float s = 0.0; for (int i = 0; i < 8; i++) { float a = float(i) * 0.785; vec2 d = vec2(cos(a), sin(a)); s += max(0.0, HT(p + d * 0.004) - h - 0.012) + 0.8 * max(0.0, HT(p + d * 0.013) - h - 0.03); } return 0.60 + 0.75 * clamp(h, -0.4, 0.4) - 0.13 * s; }
float shade(vec2 p){ return clamp(fb(p, vec2(3.0), 90.0, 6) * 1.6 - 0.28, 0.0, 1.0); }`;
const BEDS = /* glsl */`
vec2 course(vec2 p, float rows, float cols, float s){   // x: height, y: shade of the block the point lies in
  float y = p.y * rows + 0.9 * (h2(vec2(floor(p.x * cols * 0.7 + 0.6 * vn(p, vec2(9.0, rows), s + 6.0)), floor(p.y * 5.0)), vec2(floor(cols * 0.7), 5.0), s + 5.0).x - 0.5) + 0.22 * (vn(p, vec2(41.0, rows * 3.0), s + 1.0) - 0.5), i = floor(y), f = y - i, rr = h2(vec2(i, 3.0), vec2(rows, 9.0), s).x;
  float n = floor(cols * (0.6 + 0.9 * rr)), x = p.x * n + rr * 5.0 + 0.35 * (vn(p, vec2(13.0, rows * 2.0), s + 2.0) - 0.5) + 0.2 * (f - 0.5) * (rr - 0.5), k = floor(x), q = x - k; vec2 id = h2(vec2(k, i), vec2(n, rows), s + 3.0), i2 = h2(vec2(k, i), vec2(n, rows), s + 4.0);
  float lift = 0.35 * i2.x, g = clamp((f - lift) / (1.0 - lift), 0.0, 1.0);
  return vec2(0.5 * (id.x - 0.5) + 0.22 * (g - 0.4) * (i2.y - 0.2) - mix(0.04, 0.34, step(0.45, i2.y)) * smoothstep(lift + 0.10, lift - 0.05, f) - 0.10 * smoothstep(0.8, 1.0, f) - (0.05 + 0.22 * step(0.55, id.y)) * smoothstep(0.07, 0.0, min(q, 1.0 - q)), id.y); }
float HT(vec2 p){ vec2 w = p + vec2(0.006, 0.010) * (vec2(vn(p, vec2(30.0, 15.0), 40.0), vn(p, vec2(30.0, 15.0), 41.0)) - 0.5); float m = smoothstep(0.35, 0.62, vn(p, vec2(6.0, 4.0), 47.0));
  return mix(0.35, 1.0, m) * course(w, 8.0, 7.0, 10.0).x + mix(0.6, 0.2, m) * smoothstep(0.3, 0.6, vn(p, vec2(8.0, 5.0), 48.0)) * course(w, 21.0, 20.0, 20.0).x + 0.5 * (fb(p, vec2(12.0, 6.0), 100.0, 6) - 0.5) + 0.12 * chips(w, vec2(52.0, 26.0), 63.0, 0.9) - 0.14 * pits(p, vec2(44.0, 22.0), 64.0, 0.22); }
// light falls from above: what stands out over a point hides the sky from it
float openness(vec2 p, float h){ float s = 0.0; for (int i = 1; i <= 7; i++) { float d = float(i) * 0.0042; s = max(s, (HT(p + vec2(0.0, d)) - h) / (0.12 + d * 9.0)); s = max(s, 0.7 * (HT(p + vec2(d * 0.35, d * 0.7)) - h) / (0.12 + d * 9.0)); } return 0.66 + 0.25 * clamp(h, -0.5, 0.5) - 0.42 * clamp(s, 0.0, 1.5); }
float shade(vec2 p){ return clamp(0.5 * course(p, 8.0, 7.0, 10.0).y + 0.5 * vn(p, vec2(20.0, 10.0), 91.0), 0.0, 1.0); }`;

export function rockTexture(renderer, S = 1024, beds = false) {
  const rt = new WebGLRenderTarget(S, S, { minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter, wrapS: RepeatWrapping, wrapT: RepeatWrapping, generateMipmaps: true, depthBuffer: false, colorSpace: NoColorSpace });
  rt.texture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  const mat = new ShaderMaterial({
    blending: NoBlending, depthTest: false, toneMapped: false,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: /* glsl */`
      varying vec2 vUv; ${NOISE} ${beds ? BEDS : GRAIN}
      void main(){
        float e = 1.0 / ${S}.0, h = HT(vUv), x = HT(vUv + vec2(e, 0.0)) - HT(vUv - vec2(e, 0.0)), y = HT(vUv + vec2(0.0, e)) - HT(vUv - vec2(0.0, e));
        gl_FragColor = vec4(0.5 + vec2(x, y) * 4.0, clamp(openness(vUv, h), 0.0, 1.0), shade(vUv));
      }`,
  });
  const sc = new Scene(), m = new Mesh(new PlaneGeometry(2, 2), mat), cam = new OrthographicCamera(-1, 1, 1, -1, 0, 1); m.frustumCulled = false; sc.add(m);
  const prev = renderer.getRenderTarget(); renderer.setRenderTarget(rt); renderer.render(sc, cam); renderer.setRenderTarget(prev); mat.dispose(); m.geometry.dispose();
  return rt.texture;
}

// The park's masonry and paving: squared cream stone in courses with pale raised joints, and its floors: slabs with bands
// of cobbles, fish-scale and hexagon flags with grass between, broken slabs, plain concrete, brick.
import { MeshLambertMaterial } from 'three';
import { patch, shared } from './light.js';

export const meta = {
  id: 'tang-e-tikab/stone-material', name: { fa: 'سنگ‌چین و سنگ‌فرش پارک', en: 'Park masonry and paving' }, kind: 'material', place: 'tang-e-tikab', made: 'code',
  sources: ['places/tang-e-tikab/NOTES.md#built-things'],
};
// kinds (aKind): 0 squared stone wall, 1 slabs with cobble bands, 2 fish-scale flags, 3 hexagon flags, 4 broken slabs, 5 concrete, 6 yellow brick, 7 cobbles, 8 crazy stone wall with dark joints, 9 the promenade's washed-concrete tiles, 10 its grooved strip, 11 its dark gutter slabs, 12 the pale broken slabs of Salman Park with thin sunk joints
const PATTERN = /* glsl */`
uniform sampler2D uTile; varying vec2 vU; varying float vK; varying vec3 vC; vec2 gS; vec4 gG;
float h1(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
vec2 hh(vec2 p) { return vec2(h1(p), h1(p + 17.3)); }
// out: x distance to the joint (m), y id of the stone; gS its lean
vec2 course(vec2 u, float H, float L) { float r = floor(u.y / H), l = L * (0.8 + 0.5 * h1(vec2(r, 3.0))), x = u.x / l + h1(vec2(r, 9.0)) * 3.0, i = floor(x); float w = 0.16 * (h1(vec2(i, r)) - 0.5), w2 = 0.16 * (h1(vec2(i + 1.0, r)) - 0.5); float a = (x - i - w) * l, b = (i + 1.0 + w2 - x) * l; if (a < 0.0) { i -= 1.0; a = -a; } else if (b < 0.0) { i += 1.0; b = -b; } vec2 q = vec2(min(a, b), min(u.y - r * H, (r + 1.0) * H - u.y)); gS = vec2(b - a, (r + 0.5) * H - u.y); return vec2(min(q.x, q.y), h1(vec2(i, r) + 0.5)); }
vec2 cells(vec2 u, float s) { u /= s; vec2 i = floor(u), f = u - i; float a = 9.0, b = 9.0, id = 0.0; vec2 A = vec2(0.0); for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(x, y), o = 0.12 + 0.76 * hh(i + g), d = g + o - f; float q = dot(d, d); if (q < a) { b = a; a = q; A = d; id = h1(i + g + 5.0); } else if (q < b) b = q; } gS = A * s; return vec2((sqrt(b) - sqrt(a)) * 0.5 * s, id); }
vec2 scale(vec2 u, float s) { u /= s; float r0 = floor(u.y * 2.0); vec2 R = vec2(0.0, 0.5); for (int k = 0; k < 4; k++) { float r = r0 + 2.0 - float(k), o = 0.5 * mod(r, 2.0), x = floor(u.x - o + 0.5) + o; vec2 c = vec2(x, r * 0.5); float d = length(u - c); if (d < 0.52) { R = vec2((0.52 - d) * s, h1(c + 3.0)); gS = (u - c) * s; break; } } return R; }
vec2 hexa(vec2 u, float s) { u /= s; vec2 r = vec2(1.0, 1.7320508), h = r * 0.5, a = mod(u, r) - h, b = mod(u - h, r) - h, g = dot(a, a) < dot(b, b) ? a : b, q = abs(g); gS = g * s; return vec2((0.5 - max(q.x, dot(q, vec2(0.5, 0.8660254)))) * s, h1(floor((u - g) * 4.0 + 0.5))); }`;
export function build(ctx) {
  shared(ctx);
  return patch(new MeshLambertMaterial({ color: 0xffffff, vertexColors: true }), {
    key: 'stone', vHead: 'attribute float aKind; varying vec2 vU; varying float vK; varying vec3 vC;', vert: 'vU = uv; vK = aKind; vC = color;', head: PATTERN,
    color: /* glsl */`{
      float K = floor(vK + 0.5), px = fwidth(vU.x) + fwidth(vU.y); vec2 s = vec2(1.0, 0.5); gS = vec2(0.0); gG = texture2D(uTile, vU * 0.71); vec4 g2 = texture2D(uTile, vU * 0.083 + 0.3);
      vec2 w = vU + (gG.rg - 0.5) * 0.05; vec3 c = vec3(0.60, 0.52, 0.40), j = vec3(0.63, 0.59, 0.51); float jw = 0.016, bump = 1.0, grass = 0.0;
      if (K < 0.5) { s = course(w, 0.215, 0.30); c = mix(vec3(0.52, 0.43, 0.30), vec3(0.95, 0.86, 0.68), s.y); }
      else if (K < 1.5) { float r = mod(w.y, 2.05); if (r < 0.62) { s = cells(w, 0.17); c = mix(vec3(0.38, 0.35, 0.29), vec3(0.58, 0.54, 0.46), s.y); j = mix(vec3(0.42, 0.39, 0.33), vec3(0.19, 0.22, 0.09), smoothstep(0.45, 0.6, g2.r)); jw = 0.02; } else { s = course(vec2(w.x + floor(w.y / 2.05) * 0.77, r - 0.62), 1.43, 2.5); c = mix(vec3(0.68, 0.655, 0.58), vec3(0.88, 0.855, 0.77), s.y); c = mix(c, vec3(0.40, 0.385, 0.33), 0.55 * smoothstep(0.46, 0.68, g2.a * 0.6 + gG.a * 0.4)); j = mix(vec3(0.33, 0.29, 0.22), vec3(0.17, 0.21, 0.07), smoothstep(0.42, 0.58, g2.g)); jw = mix(0.016, 0.034, g2.g); bump = 0.0; } }
      else if (K < 2.5) { s = scale(w, 0.92); c = mix(vec3(0.60, 0.55, 0.45), vec3(0.75, 0.70, 0.59), s.y); jw = 0.05; grass = 1.0; bump = 0.0; }
      else if (K < 3.5) { s = hexa(w, 0.62); c = mix(vec3(0.58, 0.53, 0.44), vec3(0.72, 0.67, 0.57), s.y); jw = 0.03; grass = 1.0; bump = 0.0; }
      else if (K < 4.5) { s = cells(w, 0.62); c = mix(vec3(0.36, 0.36, 0.35), vec3(0.54, 0.53, 0.50), s.y); j = vec3(0.70, 0.68, 0.63); jw = 0.03; bump = 0.0; }
      else if (K < 5.5) { c = mix(vec3(0.55, 0.515, 0.44), vec3(0.72, 0.685, 0.60), smoothstep(0.25, 0.7, g2.a * 0.7 + gG.a * 0.35)); vec3 ck = vec3(cells(w + (g2.rg - 0.5) * 1.4, 2.3), 0.0); c *= mix(0.82, 1.0, smoothstep(0.0, 0.022, ck.x)); s = vec2(1.0, 0.5); gS = vec2(0.0); bump = 0.0; }
      else if (K < 6.5) { s = course(vU, 0.075, 0.235); c = mix(vec3(0.72, 0.55, 0.25), vec3(0.82, 0.66, 0.34), s.y); j = vec3(0.50, 0.40, 0.24); jw = 0.008; bump = 0.4; }
      else if (K > 11.5) { s = cells(w * vec2(1.0, 1.35), 0.66); c = mix(vec3(0.50, 0.485, 0.43), vec3(0.80, 0.775, 0.70), s.y); c = mix(c, vec3(0.52, 0.45, 0.34), 0.5 * smoothstep(0.5, 0.72, g2.a * 0.7 + gG.a * 0.3)); j = mix(vec3(0.36, 0.31, 0.23), vec3(0.62, 0.57, 0.47), smoothstep(0.4, 0.62, g2.g)); jw = 0.022; bump = 0.0; }
      else if (K > 8.5) {   // u across, v along (walkingpathwayoftaleghanipark.jpg, taleghani-park-of-kazerun-6.jpg): pebbly tiles, here and there a smooth brown one, whole or as a pair of narrow bars
        float g3 = texture2D(uTile, vU * 3.7).b, A = K > 10.5 ? 0.5 : 0.6, B = K > 10.5 ? 0.42 : 0.4; vec2 q = vU / vec2(A, B), i = floor(q), f = abs(fract(q) - 0.5); s = vec2(min((0.5 - f.x) * A, (0.5 - f.y) * B), h1(i)); jw = 0.007; bump = 0.0; j = vec3(0.30, 0.27, 0.22); float n = smoothstep(0.02, 0.006, px);
        c = mix(vec3(0.56, 0.49, 0.37), vec3(0.67, 0.60, 0.47), s.y) * mix(1.0, 0.55 + 0.9 * g3, n);
        float col = h1(vec2(floor(i.x), floor(i.y / 3.0))), bar = step(0.86, h1(vec2(floor(i.x / 3.0) + 7.0, floor(i.y / 7.0)))) * step(mod(i.y, 7.0), 1.5); if (col > 0.93 || bar > 0.5) c = mix(vec3(0.25, 0.155, 0.12), vec3(0.32, 0.20, 0.15), s.y);
        if (K > 9.5 && K < 10.5) { float r = abs(fract(vU.x / 0.07) - 0.5); c = vec3(0.70, 0.58, 0.31) * mix(0.9, 0.62 + 0.5 * smoothstep(0.12, 0.3, r), n); s = vec2(min((0.5 - f.y) * B, 1.0), 0.5); }
        if (K > 10.5) c = mix(vec3(0.27, 0.27, 0.26), vec3(0.38, 0.375, 0.35), s.y) * (0.8 + 0.4 * gG.b); gS = vec2(0.0); }
      else if (K > 7.5) { s = cells(w, 0.36); c = mix(vec3(0.56, 0.51, 0.40), vec3(0.76, 0.71, 0.59), s.y); j = vec3(0.09, 0.085, 0.08); jw = 0.026; bump = 0.7; }
      else { s = cells(w, 0.15); c = mix(vec3(0.34, 0.31, 0.26), vec3(0.62, 0.57, 0.49), s.y); j = vec3(0.45, 0.42, 0.36); jw = 0.014; }
      float fade = smoothstep(0.34, 0.1, px), e = smoothstep(jw - px * 0.7, jw + px * 0.7 + 0.004, s.x);
      j = mix(j, mix(vec3(0.20, 0.25, 0.08), vec3(0.24, 0.18, 0.10), g2.a), grass);
      float calm = K > 8.5 ? 0.25 : K > 0.5 && K < 5.5 ? fade * 0.55 : K > 5.5 && K < 6.5 ? 0.3 : 1.0; c *= mix(0.94, mix(0.66, 1.16, gG.b), calm); gG.rg = 0.5 + (gG.rg - 0.5) * calm; c = mix(c, c * vec3(0.72, 0.66, 0.58), smoothstep(0.5, 0.75, g2.a) * 0.6);
      diffuseColor.rgb = mix(j, c, mix(0.86, e, fade)) * vC * (0.84 + 0.3 * texture2D(uTile, vWP.xz * 0.031 + vWP.y * 0.05).a);
      gS = bump * fade * e * gS * smoothstep(0.09, 0.0, s.x - jw) * 3.0;
    }`,
    normal: /* glsl */`{ vec3 t = abs(wn.y) > 0.8 ? vec3(1.0, 0.0, 0.0) : normalize(vec3(wn.z, 0.0, -wn.x)), b = abs(wn.y) > 0.8 ? vec3(0.0, 0.0, 1.0) : vec3(0.0, 1.0, 0.0); wn = normalize(wn - t * ((gG.r - 0.5) * 1.6 + gS.x * 1.2) - b * ((gG.g - 0.5) * 1.6 - gS.y * 1.6)); normal = normalize((viewMatrix * vec4(wn, 0.0)).xyz); }`,
  });
}
const SETS = new WeakMap();
export const stone = (ctx) => { let m = SETS.get(ctx); if (!m) SETS.set(ctx, m = build(ctx)); return m; };

// The prayer hall's walls (Nasir al-Mulk): buff brick, each its own tone, in sunk joints (r10, r15), over a skirting of worn brown-grey
// stone slabs (r01, r11, r15); in the middle of each bay
// of the west wall a narrow pointed tile panel (r01, r04, r11); the south (qibla) wall tiled all over, its blind arches
// framed in bands (r10, r11, r13); on the north wall a framed panel at the end of the middle aisle (r08).
import { MeshStandardMaterial } from 'three';
import { glassPatch, lightUniforms } from '../light.js';
import { brickTexture } from '../tex.js';
import { qiblaWallTexture, Q } from '../tex/qibla-wall.js';
import { wallPanel } from '../tex/wall-panels.js';
import { HALL, WIN } from '../layout.js';
import { K } from '../arch-profile.js';

export const meta = {
  id: 'nasir-al-mulk/mat-hall-wall', name: { fa: 'دیوار شبستان', en: 'Prayer hall walls' }, kind: 'material', place: 'nasir-al-mulk',
  made: 'code', size: null, sources: ['SOURCES.md r01 r04 r05 r08 r10 r11 r13 p02', 'NOTES.md#hall'], budget: { textures: '4 canvases, 110 to 1140 px' },
};
// the length along a window recess's arch from its springing, at l from its middle and y over the springing (a round shoulder, a straight flank)
function revealGLSL() {
  const hw = WIN.recessW / 2, rise = WIN.recessCrown - WIN.recessSpring, rs = K * hw, cx = hw - rs, d = Math.hypot(cx, rise), tS = Math.PI - (Math.atan2(rise, cx) + Math.acos(rs / d)), f = (v) => v.toFixed(4);
  return `float revealLen(float l, float y) { float t = atan(y, l - ${f(cx)}); return t < ${f(tS)} && l > ${f(cx)} ? ${f(rs)} * max(t, 0.0) : ${f(rs * tS)} + length(vec2(${f(cx + rs * Math.cos(tS))} - l, y - ${f(rs * Math.sin(tS))})); }`;
}
export function build(ctx = {}) {
  const brick = brickTexture();
  return glassPatch(new MeshStandardMaterial({ map: brick, vertexColors: true, roughness: 0.8 }), ctx.U || lightUniforms(), {
    key: 'wall5', uniforms: { tQ: { value: qiblaWallTexture() }, tN: { value: wallPanel(2.6, 2.9, 'lav', 4, 230) }, tP: { value: wallPanel(0.42, 1.0, 'gold', 1, 420) }, tW: { value: wallPanel(0.88, 2.2, 'cobalt', 2, 300) } }, sky: 0.8,
    decl: `uniform sampler2D tQ, tN, tP, tW;
      ${revealGLSL()}
      float h2(vec2 p) { p = fract(p * vec2(0.1031, 0.1137)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.13); }
      float nz(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
      // a pointed head's height at u (half width w): 1 in the middle, 0 at the jambs
      float headAt(float u, float w) { float q = clamp(1.0 - abs(u) / w, 0.0, 1.0); return q < 0.18 ? sqrt(q / 0.18) * 0.5 : 0.5 + 0.5 * (q - 0.18) / 0.82; }
      // a tile border by the distance inside its edge: cream, cobalt with gold dots, cream, turquoise
      vec4 band(float e, float s) { if (e < 0.0 || e > 0.16) return vec4(0.0); vec3 c = e < 0.015 || (e > 0.115 && e < 0.13) ? vec3(0.82, 0.74, 0.55) : e < 0.115 ? mix(vec3(0.1, 0.16, 0.38), vec3(0.75, 0.42, 0.5), smoothstep(0.034, 0.028, length(vec2(e - 0.065, (fract(s * 9.0) - 0.5) / 9.0)))) : vec3(0.12, 0.42, 0.45); return vec4(c, 1.0); }`,
    map: `vec3 wn = abs(normalize(vWn)); vec2 wq = wn.y > 0.7 ? vWp.xz : wn.x > wn.z ? vWp.zy : vWp.xy;
      // the window recesses' arches: the same brick, its courses following the curve from jamb to jamb (r05, r10, r12)
      bool reveal = vWp.z < ${(-HALL.WALL_Y - 0.01).toFixed(2)} && vWp.y > ${WIN.recessSpring.toFixed(2)} && abs(vWp.x) < ${HALL.END_X.toFixed(2)} && wn.z < 0.5;
      if (reveal) { float l = abs(mod(vWp.x + ${(3.5 * HALL.PITCH).toFixed(3)}, ${HALL.PITCH.toFixed(3)}) - ${(HALL.PITCH / 2).toFixed(3)}); wq = vec2(vWp.z, ${WIN.recessSpring.toFixed(3)} + revealLen(l, vWp.y - ${WIN.recessSpring.toFixed(3)})); }
      vec3 wc; float dA0 = 0.98, X = -vWp.x;   // X: toward the north, so the qibla wall is at X < 0
      if (vWp.y < dA0 && vWp.z > ${(-HALL.WALL_Y - HALL.T_WALL + 0.02).toFixed(2)}) {      // the skirting: tall slabs 0.7 to 1 m wide, stained at the foot, worn pale along the top edge
        float sl = (wn.x > wn.z ? vWp.z + 0.31 : vWp.x) / 0.84, id = floor(sl + 0.13 * sin(floor(sl) * 5.1)), fx = abs(fract(sl) - 0.5) * 0.84, e = 0.42 - fx, px = max(fwidth(sl) * 0.84, 0.002);
        float n1 = nz(wq * vec2(2.3, 5.0) + id * 7.0), n2 = nz(wq * vec2(9.0, 23.0) + id * 3.0), n3 = nz(wq * 90.0);
        wc = mix(vec3(0.44, 0.355, 0.27), vec3(0.55, 0.47, 0.375), h2(vec2(id, 3.0))) * (0.78 + 0.26 * n1 + 0.16 * n2 + 0.10 * n3);
        wc = mix(wc, vec3(0.62, 0.55, 0.46), 0.35 * smoothstep(0.6, 0.85, n1) * smoothstep(0.75, 0.2, vWp.y));            // pale bloom of salts, low down
        wc *= mix(0.62, 1.0, smoothstep(0.0, 0.22 + 0.12 * n1, vWp.y));                                                // damp and scuffs at the foot
        wc *= mix(0.45, 1.0, smoothstep(0.004, 0.004 + px * 1.5, e)); wc *= 1.0 + 0.14 * smoothstep(0.022, 0.008, e) * smoothstep(0.004, 0.008, e);
        wc *= vWp.y > dA0 - 0.012 ? 0.5 : vWp.y > dA0 - 0.05 ? 1.22 : vWp.y > dA0 - 0.06 ? 0.7 : 1.0;                           // the rounded top edge catches the light
      } else if (wn.y > 0.5 && !reveal) wc = texture2D(map, wq / 2.2).rgb;
      else {                                                                                                     // the brick: 21 x 5.4 cm, joints 6 to 8 mm deep
        vec2 b = vec2(wq.x / 0.215, (reveal ? wq.y : vWp.y) / 0.0545), fw = fwidth(b); float row = floor(b.y); b.x += 0.5 * mod(row, 2.0) + 0.05 * (h2(vec2(row, 9.0)) - 0.5); vec2 q = floor(b), f = fract(b);
        float t = h2(q), t2 = h2(q + 17.3), near = 1.0 - smoothstep(0.22, 0.75, fw.y), big = nz(wq * vec2(0.9, 1.4) + 5.0);
        vec3 br = mix(vec3(0.80, 0.645, 0.43), vec3(0.93, 0.80, 0.60), t); br = mix(br, vec3(0.78, 0.56, 0.38), step(0.86, t2) * 0.7); br = mix(br, vec3(0.90, 0.84, 0.71), step(t2, 0.12) * 0.7);
        br *= 0.93 + 0.14 * nz(wq * vec2(60.0, 110.0) + t * 40.0) * near;
        float jx = min(f.x, 1.0 - f.x) * 0.215, jy = min(f.y, 1.0 - f.y) * 0.0545, wob = 0.0016 * nz(wq * 38.0), ax = fw.x * 0.215 * 0.7, ay = fw.y * 0.0545 * 0.7;
        float in_ = smoothstep(0.0032 + wob - ax, 0.0045 + wob + ax, jx) * smoothstep(0.0032 + wob - ay, 0.0045 + wob + ay, jy);
        vec3 jt = vec3(0.60, 0.51, 0.385) * (f.y > 0.5 ? 0.62 : 0.95);                                         // the joint lies in the shade of the brick over it
        br *= 1.0 + near * (0.15 * smoothstep(0.80, 0.93, f.y) - 0.20 * smoothstep(0.24, 0.08, f.y));           // each brick's own upper and lower edge
        wc = mix(mix(br * 0.93, jt, 0.22), mix(jt, br, in_), near) * (0.90 + 0.18 * big);
        wc *= mix(0.86, 1.0, smoothstep(0.98, 1.5, vWp.y + 0.3 * big));                                            // hands and shoulders have darkened it low down
      }
      if (vWp.y >= dA0 || vWp.z <= ${(-HALL.WALL_Y - HALL.T_WALL + 0.02).toFixed(2)}) {
      if (false) {
      } else if (X < ${(-HALL.END_X + 0.02).toFixed(2)} && X > ${(-HALL.END_X - 0.7).toFixed(2)} && abs(vWp.z) < ${(HALL.WALL_Y + 0.02).toFixed(2)}) {     // the qibla wall
        vec2 g = vec2(dFdx(vWp.z), dFdy(vWp.z)) / ${Q.w.toFixed(3)}, h = vec2(dFdx(vWp.y), dFdy(vWp.y)) / ${(Q.y1 - Q.y0).toFixed(3)};
        wc = textureGrad(tQ, vec2(abs(vWp.z) / ${Q.w.toFixed(3)}, (vWp.y - ${Q.y0.toFixed(3)}) / ${(Q.y1 - Q.y0).toFixed(3)}), vec2(g.x, h.x), vec2(g.y, h.y)).rgb;
        if (wn.x < 0.5) wc = vec3(0.10, 0.40, 0.43);                                         // the arches' reveals: plain turquoise
        if (X < ${(-HALL.END_X - 0.14).toFixed(2)}) wc = texture2D(tP, vec2((wn.x > 0.5 ? vWp.z + 0.62 : vWp.x - ${HALL.END_X.toFixed(2)}) / 0.4133, (vWp.y - 0.98) / 0.99)).rgb;   // the mihrab's niche, tall narrow panels
      } else if (vWp.z > ${(HALL.WALL_Y + 0.15).toFixed(2)} && vWp.z < ${(HALL.WALL_Y + 0.4).toFixed(2)}) {                                    // the west wall's panels
        float dx = mod(vWp.x + ${(3.5 * HALL.PITCH).toFixed(3)}, ${HALL.PITCH.toFixed(3)}) - ${(HALL.PITCH / 2).toFixed(3)}, e = min(min(0.44 - abs(dx), vWp.y - 1.12), 2.95 + 0.45 * headAt(dx, 0.44) - vWp.y);
        if (e > 0.0) { vec4 b = band(e * 1.25, vWp.y); wc = b.a > 0.0 ? b.rgb : texture2D(tW, vec2(dx / 0.88 + 0.5, (vWp.y - 1.12) / 2.3)).rgb; }
      } else if (X > ${(HALL.END_X + 0.03).toFixed(2)} && X < ${(HALL.END_X + 0.12).toFixed(2)} && abs(vWp.z) < 1.31) {  // the north wall's panel
        wc = texture2D(tN, vec2(vWp.z / 2.6 + 0.5, (vWp.y - 0.98) / 2.95)).rgb;
      } }
      diffuseColor.rgb = diffuse * wc;`,
  });
}

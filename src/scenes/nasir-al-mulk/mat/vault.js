// The prayer hall's vaults (Nasir al-Mulk). What is laid where is worked out from the point's place in its bay (r01, r04,
// r05, r08, r11, r13, r16): the arches along the two rows carry the banna'i band, run along their curve; the middle
// aisle's cross arches the floral band; the side aisles' cross arches scattered glazed bricks. Over each bay, from the
// arches up to the dome's foot, a net of tiled lozenges between buff brick ribs, drawn on the vault's own ellipsoid (so
// the lozenges shrink toward the dome as they do there), ending in a zigzag at the sides, on a round rim in the middle; then the dome: floral over the middle
// aisle, coursed brick over the side aisles.
import { MeshStandardMaterial } from 'three';
import { glassPatch, lightUniforms } from '../light.js';
import { bandTexture, archFloralTexture, dotsTexture, domeFloralTexture, domeBrickTexture, netTexture } from '../tex/vaults.js';
import { HALL } from '../layout.js';
import { K } from '../arch-profile.js';

export const meta = {
  id: 'nasir-al-mulk/mat-vault', name: { fa: 'کاشی و معقلی طاق‌های شبستان', en: 'Prayer hall vault tiling' }, kind: 'material',
  place: 'nasir-al-mulk', made: 'code', size: null, sources: ['SOURCES.md r01 r04 r05 r08 r11 r13 r16 r25', 'NOTES.md#vaults'],
  budget: { textures: '6 canvases, 512 to 2048 px' },
};

const F = (v) => v.toFixed(4);
export function build(ctx = {}) {
  const U = ctx.U || lightUniforms(), h = HALL.IMP / 2, hw = HALL.PITCH / 2 - h;
  // the arch's outline (../arch-profile.js): a round shoulder, then a straight flank; its length measured from the springing
  const rs = K * hw, cx = hw - rs, d = Math.hypot(cx, HALL.RISE), tS = Math.PI - (Math.atan2(HALL.RISE, cx) + Math.acos(rs / d));
  const tx = cx + rs * Math.cos(tS), ty = rs * Math.sin(tS), s0 = rs * tS, S1 = s0 + Math.hypot(tx, HALL.RISE - ty);
  const inner = HALL.ROWS - h, a = HALL.ROWS + h, sc = (a + HALL.WALL_Y) / 2, sw = HALL.WALL_Y - a;
  const rM = Math.hypot(2 * hw, 2 * inner) / 2 + 0.01, rS = Math.hypot(2 * hw, sw) / 2 + 0.01, z0 = HALL.SPR - 0.1;
  return glassPatch(new MeshStandardMaterial({ map: bandTexture(), vertexColors: true, roughness: 0.5 }), U, {
    key: 'vault11', out: false,
    uniforms: { tArch: { value: archFloralTexture() }, tDots: { value: dotsTexture() }, tDomeM: { value: domeFloralTexture() }, tDomeS: { value: domeBrickTexture() }, tNet: { value: netTexture() } },
    rough: 'if (gRough > 0.0) roughnessFactor = gRough;', normal: 'normal = normalize(normal + gTilt);',
    decl: `float gRough = -1.0; vec3 gTilt = vec3(0.0); float h21(vec2 p) { p = fract(p * vec2(0.1031, 0.1137)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.13); }
      uniform sampler2D tArch, tDots, tDomeM, tDomeS, tNet;
      float arcLen(float l, float y) {      // along the arch from its springing: l the distance from the arch's middle
        float t = atan(y, l - ${F(cx)});
        return t < ${F(tS)} && l > ${F(cx)} ? ${F(rs)} * max(t, 0.0) : ${F(s0)} + length(vec2(${F(tx)} - l, y - ${F(ty)})); }`,
    map: `#include <map_fragment>
      { vec3 fn = normalize(cross(dFdx(vWp), dFdy(vWp)));
        float bay = clamp(floor(vWp.x / ${F(HALL.PITCH)} + 3.5), 0.0, 6.0), dx = vWp.x - (bay - 3.0) * ${F(HALL.PITCH)};
        float az = abs(vWp.z), up = vWp.y - ${F(HALL.SPR)};
        bool side = az > ${F(HALL.ROWS)}, cross_ = abs(dx) > ${F(hw - 0.004)}, along = abs(az - ${F(HALL.ROWS)}) < ${F(h - 0.004)};
        vec3 c;
        if (abs(fn.y) < 0.3 && (cross_ && abs(fn.x) > 0.7 || along && abs(fn.z) > 0.7)) {      // the arches' faces: plain brick
          vec2 b = vec2((abs(fn.x) > 0.7 ? vWp.z : vWp.x) / 0.21, vWp.y / 0.062); b.x += 0.5 * mod(floor(b.y), 2.0); vec2 e = abs(fract(b) - 0.5), w = fwidth(b);
          c = mix(vec3(0.7, 0.58, 0.42), vec3(0.52, 0.43, 0.31), clamp(smoothstep(0.47 - w.x, 0.5, e.x) + smoothstep(0.42 - w.y, 0.5, e.y), 0.0, 1.0) * (1.0 - smoothstep(0.3, 1.0, w.y)));
        } else if (along) {                         // the arch from column to column
          // turned so that the Kufic reads the right way round on every leg (its top toward the crown)
          c = texture2D(map, vec2((vWp.z - sign(vWp.z) * ${F(HALL.ROWS)}) * sign(dx) / ${F(HALL.IMP)} + 0.5, arcLen(abs(dx), up) / ${F(S1)})).rgb;
        } else if (cross_) {                 // the arch across the aisle
          float w = (${F(HALL.PITCH / 2)} - abs(dx)) * sign(dx) / ${F(HALL.IMP)} + 0.5, l = side ? abs(az - ${F(sc)}) : az, s = arcLen(l, up);
          c = side ? texture2D(tDots, vec2(w, s / ${F(HALL.IMP)})).rgb : texture2D(tArch, vec2(w, s / ${F(S1)})).rgb;
        } else {
          vec2 q = vec2(dx, side ? (az - ${F(sc)}) * sign(vWp.z) : vWp.z);
          float R0 = side ? ${F(rS)} : ${F(rM)}, k = ((side ? ${F(HALL.CROWN_S)} : ${F(HALL.CROWN_M)}) - ${F(z0)}) / R0;
          float ph = atan((vWp.y - ${F(z0)}) / k, length(q)), lon = atan(q.y, q.x);
          float merc = log(tan(clamp(ph, 0.0, 1.5) * 0.5 + 0.7853982));       // the ellipsoid's own latitude, evenly shaped
          float n = 32.0 / 6.2831853, uu = lon * n, foot = 1.12, vv = (foot - merc) * n * 0.86;
          float zig = side ? abs(fract(uu) - 0.5) : 0.0;                                    // the side domes' foot steps between the lozenges; the middle ones end in a clean circle (r13, r16)
          if (vv > zig) {
            vec2 cell = vec2(uu + vv, uu - vv), f = fract(cell); vec2 id = floor(cell);
                        // (gradients of the continuous coordinates, so no seams at the cells' edges)
            vec2 sc4 = vec2(0.25, 0.5), gx = dFdx(cell) * sc4, gy = dFdy(cell) * sc4;
            float kind = mod(id.x, 2.0) + 2.0 * mod(id.y, 2.0);                              // four panels in turn, no two alike side by side
            c = textureGrad(tNet, vec2((f.x + kind) * 0.25, side ? f.y * 0.5 : 0.5 + f.y * 0.5), gx, gy).rgb;
            // each panel its own firing: tone, warmth and the way it catches the light; the ribs stand proud of the panels and shade them
            float hv = h21(id + bay * 17.0 + (side ? 91.0 : 0.0) * sign(vWp.z)), hw = h21(id.yx + 7.3 + bay * 5.0);
            vec2 rb = min(f, 1.0 - f); float in_ = smoothstep(0.075, 0.095, min(rb.x, rb.y)), px = 1.0 - smoothstep(0.02, 0.2, max(fwidth(cell.x), fwidth(cell.y)));
            c *= mix(vec3(1.06), mix(vec3(0.74, 0.78, 0.84), vec3(1.2, 1.12, 1.0), hv), in_);
            c *= 1.0 - 0.5 * px * in_ * (1.0 - smoothstep(0.09, 0.17, min(f.x, 1.0 - f.y)));      // the shadow under the upper ribs
            gTilt = (vec3(hv, hw, fract(hv * 7.0 + hw)) - 0.5) * 0.16 * in_; gRough = mix(0.85, 0.22 + 0.25 * hw, in_);
          } else {
            float pole = 1.5707963 - 2.0 * atan(tanh(foot * 0.5)), rr = (1.5707963 - ph) / pole * 0.5;
            vec2 uvd = vec2(cos(lon), sin(lon)) * min(rr, 0.72) * 0.94 + 0.5;
            c = side ? texture2D(tDomeS, uvd).rgb : texture2D(tDomeM, uvd).rgb;
            float e = zig - vv; if (side && e < 0.075) c = e < 0.05 ? vec3(0.07, 0.07, 0.09) : vec3(0.17, 0.42, 0.5);
          }
        }
        // the middle aisle's painted tiles are old and dusky (r01, r08, r12): their colours drawn in toward a warm ochre brown, no two 15 cm tiles fired alike
        if (!side && !along && !(abs(fn.y) < 0.3 && cross_ && abs(fn.x) > 0.7)) {
          float l = dot(c, vec3(0.3, 0.55, 0.15)); vec2 tq = cross_ ? vec2(vWp.y, vWp.z) / 0.16 : vWp.xz / 0.16; float tv = h21(floor(tq) + bay * 3.0), tw2 = h21(floor(tq).yx + 5.1);
          c = mix(vec3(l) * vec3(1.16, 0.97, 0.74), c, 0.56 + 0.16 * tw2) * (0.66 + 0.34 * tv); }
        diffuseColor.rgb = diffuse * c; }`,
  });
}

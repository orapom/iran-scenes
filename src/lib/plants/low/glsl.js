// The shader that turns the numbers of body.js into leaves, stems and petals. Near by a body is a folded, bent strip of twenty-four triangles; farther off two
// triangles. How many bodies a plant shows falls steadily with the distance and those that stay grow to cover the same, so nothing ever changes at once.
export const VHEAD = `
#include <common>
uniform highp usampler2D uBody; uniform highp sampler2D uLook; uniform vec3 uEye, uSunAt; uniform float uPix, uHair, uTime, uWind, uCast; uniform vec2 uBlow; uniform vec3 uShadow;
attribute vec4 iA, iB;  // first body, how many, its kind's row, chance | the ground's slope x and z, brightness, how many bodies this mesh can draw
varying vec4 vCol, vMade; varying vec4 vSelf; varying vec3 vWp; varying vec2 vAcross;
vec3 turnBy(vec4 q, vec3 v) { return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
float oneByte(uint v, int k) { return float((v >> (8 * k)) & 255u) / 255.0; }
vec4 look(int k) { return texelFetch(uLook, ivec2(k, int(iA.z + 0.5)), 0); }
`;
export const VBODY = `
vec3 bPos = vec3(0.0), bNor = vec3(0.0, 1.0, 0.0); vCol = vec4(0.0); vMade = vec4(0.0); vSelf = vec4(1.0); vAcross = vec2(0.0); bool bGone = true;
{
  int id = gl_VertexID / VPE, vi = gl_VertexID % VPE; float el = float(id), cnt = iA.y; mat3 im = mat3(instanceMatrix); float s2 = dot(im[1], im[1]), s1 = sqrt(s2);
  vec4 h0 = look(0), h1 = look(1); vec3 eye = (uEye - instanceMatrix[3].xyz) * im / s2;   // the eye as the plant sees it
  float dist = length(eye - vec3(0.0, h0.w * 0.5, 0.0)) * s1, far = max(dist - h1.x * s1, 0.05), dn = far * uPix / (h0.x * s1);
  float K = clamp(cnt * pow(min(1.0, 1.0 / dn), h0.y), min(cnt, h0.z), min(cnt, iB.w));
  #ifdef SHADE
    K = min(K, max(cnt * 0.4, 60.0));
  #endif
  K = min(K, iB.w);
  if (el < K) {
    int o = (int(iA.x + 0.5) + id) * 2; ivec2 at = ivec2(o & 2047, o >> 11); uvec4 a = texelFetch(uBody, at, 0), b = texelFetch(uBody, at + ivec2(1, 0), 0);
    int ty = int(b.y & 255u) * 4 + 4; vec4 A = look(ty), B = look(ty + 1), F = look(ty + 2), G = look(ty + 3); float order = oneByte(b.y, 3);
    if (order <= A.w && A.w > 0.0) {
      bGone = false; float ratio = cnt / K, grow = clamp((K - el) / (0.16 * K), 0.0, 1.0); if (K >= cnt) grow = 1.0;
      vec2 xy = unpackHalf2x16(a.x), zl = unpackHalf2x16(a.y), wb = unpackHalf2x16(b.x); vec4 q = normalize(vec4(unpackSnorm2x16(a.z), unpackSnorm2x16(a.w))); vec3 p0 = vec3(xy, zl.x);
      vec3 d = turnBy(q, vec3(0.0, 1.0, 0.0)), n = turnBy(q, vec3(0.0, 0.0, 1.0)), s = cross(d, n); float tint = oneByte(b.y, 1), taper = oneByte(b.y, 2);
      float len = zl.y * pow(ratio, F.z) * grow, wid = wb.x * pow(ratio, F.w) * grow, bend = wb.y; bool stem = G.x > 0.5;
      #if VPE == 4
        bool rod = stem && F.y < 0.1; float t = rod ? float(vi / 2) : (vi == 0 ? 0.0 : vi == 3 ? 1.0 : 0.42), sd = rod ? float(vi % 2) * 2.0 - 1.0 : (vi == 1 ? -1.0 : vi == 2 ? 1.0 : 0.0), prof = rod ? 1.0 : 1.12;
      #else
        float t = position.y; if (!stem && F.y < 0.5 && F.y > 0.3) t = 1.0 - pow(1.0 - t, 1.45);   // (round ends get more points)
        float sd = position.x, prof = F.y < 0.05 ? 1.0 : pow(max(0.0, sin(3.14159 * pow(t, F.x))), F.y);
      #endif
      float tp = stem || F.y < 0.05 ? mix(1.0, taper, t) : 1.0, px = dist * uHair / s1;       // one point of the picture, in the plant's metres
      if (stem) wid *= tp; float w = max(wid * prof, stem || F.w > 0.6 ? min(px * 0.95, 6.0 * wid) * (stem ? 1.0 : prof) : 0.0) * 0.5;
      vec3 c = p0, dd = d, nn = n;
      if (abs(bend) > 0.01) { float k = bend * t; c += (d * sin(k) + n * (cos(k) - 1.0)) * (len / bend); dd = d * cos(k) - n * sin(k); nn = n * cos(k) + d * sin(k); } else c += d * len * t;
      #ifdef SHADE
        vec3 see = uSunAt * im / s1;
      #else
        vec3 see = normalize(eye - c);
      #endif
      vec3 N;
      if (stem) { vec3 sv = cross(dd, see); float l = length(sv); s = l > 1e-3 ? sv / l : s; N = normalize(cross(s, dd)); bPos = c + s * sd * w; bNor = F.y > 0.1 ? normalize(N + dd * (t * 1.8 - 0.9)) : N; vAcross = vec2(sd, t); vMade = vec4(1.0, G.y, B.w, 0.0); }
      else { float fold = G.z; bPos = c + (s * sd + nn * abs(sd) * fold) * w; N = normalize(nn - s * sd * fold); float up = dot(see, nn); vMade = vec4(up < 0.0 && abs(G.x + 1.0) > 0.4 ? -1.0 : 0.0, G.y, B.w, G.x);   // (G.x: -1 a petal, the same on both sides; -2 a leaf with a dark ring)
        if (dot(see, N) < 0.0) N = -N; bNor = N; vAcross = vec2(sd, G.x < -1.5 ? length(vec2(t * len, w)) / len : t); }
      // from afar single faces no longer count: the light falls on the whole round of the plant
      vec3 round = normalize(vec3(c.x, (c.y - h0.w * h1.z) * 0.9 + 0.12 * h0.w, c.z)); float whole = clamp(log2(ratio) * 0.15, 0.0, 0.62); bNor = normalize(mix(bNor, round, stem ? whole * 0.6 : whole));
      // its own shade: sun from the side it stands on, sky
      vec3 su = uSunAt * im / s1; float az = atan(su.z, su.x) / 6.28318 * 6.0; if (az < 0.0) az += 6.0; int i0 = int(floor(az)) % 6, i1 = (i0 + 1) % 6; float T0 = i0 < 3 ? oneByte(b.z, i0 + 1) : oneByte(b.w, i0 - 3), T1 = i1 < 3 ? oneByte(b.z, i1 + 1) : oneByte(b.w, i1 - 3);
      float Ts = mix(mix(T0, T1, fract(az)), oneByte(b.z, 0), smoothstep(0.55, 1.0, su.y)), sky = oneByte(b.w, 3), under = h1.w > 0.5 ? 1.0 : 0.55 + 0.45 * smoothstep(0.0, 0.22, c.y / h0.w);
      float mapped = uCast * (1.0 - smoothstep(uShadow.z * 0.7, uShadow.z, distance(instanceMatrix[3].xz, uShadow.xy))); vSelf = vec4(mix(Ts, sqrt(Ts), mapped), (0.72 + 0.6 * sky) * under, clamp(log2(ratio) * 0.2, 0.0, 1.0), tint);
      vec3 col = mix(A.rgb, B.rgb, tint) * iB.z * (0.93 + 0.14 * fract(iA.w * 7.31)); col *= mix(vec3(1.05, 1.0, 0.86), vec3(0.96, 1.0, 1.08), fract(iA.w * 3.7)); if (stem && h1.w < 0.5) col *= mix(0.5, 1.0, smoothstep(-0.01, 0.09, c.y / h0.w));   // (feet stand in their own shade, splashed with earth)
      vCol = vec4(col, G.w);
      // wind: the plant leans and swings, more the higher; leaves tremble. Every body is moved by where it is, so all stay joined
      vec3 bl = vec3(uBlow.x, 0.0, uBlow.y) * im / s1; float hh = max(0.0, bPos.y) / h0.w, ph = instanceMatrix[3].x * 0.31 + instanceMatrix[3].z * 0.23, gust = (0.5 + 0.5 * sin(uTime * 0.43 + ph)) * uWind;
      bPos += (bl * (0.35 + 0.65 * sin(uTime * 1.5 + ph * 3.0 + bPos.y)) + vec3(sin(uTime * 1.13 + ph + bPos.z * 2.0), 0.0, cos(uTime * 0.91 + ph + bPos.x * 2.0)) * 0.5) * hh * hh * gust * h0.w * 0.022 * look(2).x;
      if (!stem) bPos += n * sin(uTime * 4.1 + order * 40.0 + ph) * t * len * 0.05 * gust * look(2).y;
      // its foot follows the ground's slope
      vec2 off = (im * vec3(bPos.x, 0.0, bPos.z)).xz; bPos.y += dot(iB.xy, off) / s1 * exp(-max(0.0, bPos.y) / h0.w * look(2).z);
    }
  }
}
#ifdef USE_INSTANCING
vWp = (modelMatrix * instanceMatrix * vec4(bPos, 1.0)).xyz;
#endif
`;
// the light: as on the trees (stage.js), and each body's own share of sun and sky
export const LIGHT = `varying vec3 vViewPosition; struct LambertMaterial { vec3 diffuseColor; float specularStrength; };
void RE_Direct_Lambert(const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight) {
  float d = dot(geometryNormal, directLight.direction), leaf = 1.0 - step(0.5, vMade.x), nl = saturate(d * 0.9 + 0.1);
  float thru = vMade.y * leaf * saturate(0.25 - d) * (0.6 + 0.6 * saturate(dot(-geometryViewDir, directLight.direction)));
  vec3 L = directLight.color * vSelf.x;
  reflectedLight.directDiffuse += (nl * material.diffuseColor + thru * material.diffuseColor * mix(vec3(1.2, 1.28, 0.72), vec3(0.9, 1.0, 0.9), min(1.0, uNight * uPale * 2.0))) * L * RECIPROCAL_PI;
  vec3 hv = normalize(directLight.direction + geometryViewDir);
  reflectedLight.directDiffuse += L * pow(saturate(dot(geometryNormal, hv)), 26.0) * saturate(d + 0.1) * vMade.z * exp(-length(vViewPosition) * 0.04);
}
void RE_IndirectDiffuse_Lambert(const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight) { reflectedLight.indirectDiffuse += irradiance * vSelf.y * BRDF_Lambert(material.diffuseColor); }
#define RE_Direct RE_Direct_Lambert
#define RE_IndirectDiffuse RE_IndirectDiffuse_Lambert`;
export const FHEAD = `
#include <common>
varying vec4 vCol, vMade, vSelf; varying vec2 vAcross;
`;
export const COLOUR = `
#include <color_fragment>
{ vec3 c = vCol.rgb; float px = max(fwidth(vAcross.x), 1e-4), near = smoothstep(0.7, 0.12, px);
  if (vMade.x > 0.5) { float g = texture2D(uNoise, vec2(vWp.y * 2.7 + vSelf.w * 7.0, vWp.x * 1.9 + vWp.z * 2.3)).g; c *= 1.0 + (g - 0.5) * 0.9 * near * vCol.a; }
  else { float rib = smoothstep(0.16 + px, 0.02, abs(vAcross.x)) * near; c = mix(c, c * 1.35 + 0.05, rib * vCol.a); c *= 1.0 + (texture2D(uNoise, vWp.xz * 3.0 + vWp.y * 1.7).r - 0.5) * 0.5 * near;
    if (vMade.x < -0.5) c = mix(c, vec3(dot(c, vec3(0.3, 0.55, 0.15))) * vec3(0.96, 1.05, 0.98) * 1.25, 0.55 * step(0.01, vCol.a)); }
  if (vMade.w < -1.5) c *= 1.0 - 0.5 * smoothstep(0.3, 0.52, vAcross.y) * smoothstep(0.78, 0.58, vAcross.y) * (0.35 + 0.65 * vSelf.w); else if (vMade.w < -0.5) c *= mix(vec3(0.62, 0.45, 0.6), vec3(1.0), smoothstep(0.0, 0.4, vAcross.y));
  diffuseColor.rgb = c * 0.92 + vec3(0.036, 0.038, 0.044);   // (the dull shine of real surfaces: without it dark ones turn yellow under the tone curve)
  if (uSnow > 0.001) { float sn = smoothstep(0.9 - 0.75 * uSnow, 1.2 - 0.75 * uSnow, 0.8 * abs(inverseTransformDirection(normalize(vNormal), viewMatrix).y) * (0.35 + 0.65 * vSelf.y) + 0.4 * texture2D(uNoise, vWp.xz * 0.23 + vWp.y * 0.11).g); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.86, 0.86, 0.87), sn * min(1.0, uSnow * 1.5)); }
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(0.35, 0.5, 0.15))), uNight * uPale); }
`;
export const LAMP = `
#include <emissivemap_fragment>
if (uLamp > 0.001) { float gl = planAt(vWp).r, up = exp(-abs(vWp.y - uFootY - 1.6) * 0.42); totalEmissiveRadiance += diffuseColor.rgb * uGlowCol * uLamp * gl * (0.25 + up) * 1.5 * vSelf.y; }
`;

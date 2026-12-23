// Mirror work as it is really cut (reference photos e01 and e02, SOURCES.md): the wall is a net of long straight cames that cross into six-pointed
// stars and hexagons; every triangle of the net is a low pyramid of three pieces of plane mirror, some hexagons are one flat pane with a
// bevelled rim, some stars are amber glass. Each piece mirrors its own sharp scrap of the room, bright lamp, dark doorway or red carpet,
// and as one walks they change by turns; nothing is animated. Made in the shader from world position; the room it mirrors is
// drawn there too, for a blurred environment map cannot make glass look cut. From afar the pieces run together into a quiet shimmer.
//   mirrorMaterial(S, { cut: 0.075 })                     cut: the side of a triangle in metres
//     came, cameW: colour and width of the lines; seam: colour of the hair lines between the pieces; amber: colour, amberK: share of the stars
//     pane: share of hexagons that are one flat pane; tilt: slope of the pieces; loose: how far each is out of true; bow: how far the glass is from flat; tint; env, envNight: brightness
//     room: { wall, dark, floor, gold, lamp, window, accent } colours of what it mirrors (sRGB); a `map` on the material multiplies the glass
import { MeshStandardMaterial, Color } from 'three';
export const ROOM = { wall: '#d6cbb8', dark: '#2a2520', floor: '#6a4c3c', gold: '#b48a4a', lamp: '#fff0d2', window: '#dfeaf5', accent: '#5d7472' };
const v3 = (c) => `vec3(${new Color(c).toArray().map((v) => v.toFixed(4)).join(', ')})`;
// GLSL: `cmRoom(direction)`, the light of a mirror-lined hall that way; needs `uniform float uLamp; uniform sampler2D uCmN` (S.U.noise)
export const cutRoom = (R = ROOM) => `        vec3 cmH(vec3 q) { return fract(sin(vec3(dot(q, vec3(12.99, 78.23, 3.71)), dot(q, vec3(39.35, 11.13, 7.13)), dot(q, vec3(73.1, 27.9, 1.93)))) * 43758.55); }
        // the hall round about, by direction: carpet, a dado, arched bays by turns pale, dark and gilded, windows, and lamps in rings under a pale vault
        vec3 cmRoom(vec3 d) {
          float az = atan(d.z, d.x) * 2.5464791 + 0.3, el = d.y, b = floor(az), u = az - b - 0.5; vec3 h = cmH(vec3(b, 3.0, 5.0)); float arch = 0.46 - 0.9 * u * u * (1.0 + abs(u));
          vec4 t1 = texture2D(uCmN, vec2(az * 0.32, el * 0.8)), t2 = texture2D(uCmN, vec2(az * 1.3 + el, el * 2.7));                 // the halls are mirror-lined too: broken light everywhere
          vec3 c = mix(${v3(R.wall)} * 0.75, ${v3(R.gold)} * 0.7, smoothstep(0.38, 0.44, abs(u)) * 0.6);                             // piers
          float bay = smoothstep(0.39, 0.35, abs(u)) * smoothstep(arch + 0.03, arch - 0.03, el);
          vec3 in_ = h.x < 0.2 ? ${v3(R.dark)} : (h.x < 0.72 ? ${v3(R.wall)} : (h.x < 0.9 ? ${v3(R.gold)} * 0.9 : ${v3(R.accent)})); in_ *= 0.35 + 1.0 * smoothstep(-0.35, 0.5, el + (t1.r - 0.5) * 0.4);
          float win = step(0.62, h.y) * smoothstep(0.22, 0.18, abs(u)) * smoothstep(-0.04, 0.04, el) * smoothstep(arch - 0.08, arch - 0.13, el) * smoothstep(0.08, 0.14, abs(fract(u * 7.5) - 0.5));
          in_ = mix(in_, mix(${v3(R.window)} * 2.2, vec3(0.03, 0.045, 0.09), uLamp), win); c = mix(c, in_, bay);
          c = mix(c, ${v3(R.gold)} * 0.95, smoothstep(0.42, 0.44, el) * smoothstep(0.5, 0.48, el));                                  // the band over the bays
          c = mix(c, ${v3(R.wall)} * (0.45 + 0.95 * t2.g), smoothstep(0.47, 0.52, el));                                                // the vault
          vec3 fl = mix(${v3(R.floor)}, ${v3(R.wall)} * 0.5, smoothstep(0.45, 0.62, t1.g)) * (0.9 + 0.7 * smoothstep(-0.9, -0.2, el)); // carpets and trodden stone
          c = mix(c, fl, smoothstep(-0.24, -0.3, el)); c *= 0.75 + 2.1 * t1.b * (0.35 + 1.1 * t2.r * t2.r);
          vec2 lq = vec2(az * 5.0, (el - 0.5) * 12.0), lc = fract(lq) - 0.5; float ring = smoothstep(0.26, 0.36, el) * smoothstep(0.8, 0.66, el) * step(0.36, cmH(vec3(floor(az * 0.9), 2.0, 1.0)).x);
          c += ${v3(R.lamp)} * (mix(5.0, 8.0, uLamp) * ring * smoothstep(0.36, 0.08, length(lc)) + 0.4 * ring); return c; }`;
export function cutMirror(S, o = {}) {
  const f = (v) => Number(v).toFixed(5), R = { ...ROOM, ...(o.room || {}) }, s = o.cut;
  const m = new MeshStandardMaterial({ color: new Color(o.tint ?? '#e9ecea'), metalness: 1, roughness: o.rough ?? 0.1, envMap: o.outdoor ? S.env.night : S.env.room, envMapIntensity: o.env ?? 1 });
  m.userData.shrineEnv = !!o.outdoor; m.userData.envDay = o.env ?? 1; m.userData.envNight = o.envNight ?? 1;
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uLamp = S.U.uLamp; sh.uniforms.uCmN = { value: S.U.noise };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; varying vec3 vWn;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWp = (modelMatrix * vec4(transformed, 1.0)).xyz; vWn = mat3(modelMatrix) * objectNormal;\n#ifdef USE_INSTANCING\nvWp = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz; vWn = mat3(modelMatrix) * mat3(instanceMatrix) * objectNormal;\n#endif');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
        uniform float uLamp; uniform sampler2D uCmN; varying vec3 vWp; varying vec3 vWn; vec3 cmL = vec3(0.0); float cmLine = 0.0;
${cutRoom(R)}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        { vec3 N = normalize(vWn), V = normalize(vWp - cameraPosition); if (dot(N, V) > 0.0) N = -N; vec3 aw = abs(N), ta, tb; vec2 p;
          if (aw.x > aw.y && aw.x > aw.z) { p = vWp.zy; ta = vec3(0.0, 0.0, 1.0); tb = vec3(0.0, 1.0, 0.0); } else if (aw.y > aw.z) { p = vWp.xz; ta = vec3(1.0, 0.0, 0.0); tb = vec3(0.0, 0.0, 1.0); } else { p = vWp.xy; ta = vec3(1.0, 0.0, 0.0); tb = vec3(0.0, 1.0, 0.0); }
          ta = normalize(ta - N * dot(ta, N)); tb = normalize(tb - N * dot(tb, N));
          vec2 q = p / ${f(s)}; float px = length(fwidth(q)) * 0.7071, near = 1.0 - smoothstep(0.1, 0.34, px);
          // the net of triangles: which one, and where in it
          vec2 sk = vec2(q.x - q.y * 0.5773503, q.y * 1.1547005), si = floor(sk), sf = sk - si; float up = step(1.0, sf.x + sf.y), sg = 1.0 - 2.0 * up;
          vec3 la = up > 0.5 ? vec3(sf.x + sf.y - 1.0, 1.0 - sf.x, 1.0 - sf.y) : vec3(1.0 - sf.x - sf.y, sf.x, sf.y);
          vec2 cs = si + (up > 0.5 ? vec2(0.6666667) : vec2(0.3333333)), ce = vec2(cs.x + cs.y * 0.5, cs.y * 0.8660254);
          vec2 e0 = sg * vec2(0.8660254, 0.5), e1 = sg * vec2(-0.8660254, 0.5), e2 = sg * vec2(0.0, -1.0);                          // outward across each side
          vec4 st = cmStar(ce), n0 = cmStar(ce + e0 * 0.5773503), n1 = cmStar(ce + e1 * 0.5773503), n2 = cmStar(ce + e2 * 0.5773503); bool star = st.z < 1.3;
          vec3 came = vec3((n0.z < 1.3) != star, (n1.z < 1.3) != star, (n2.z < 1.3) != star);                                       // a came runs between star and hexagon
          vec3 di = la * 0.8660254; float dc = min(min(mix(9.0, di.x, came.x), mix(9.0, di.y, came.y)), mix(9.0, di.z, came.z));
          vec2 g; float mn, md; vec3 id; if (la.x < la.y && la.x < la.z) { g = e0; mn = la.x; md = min(la.y, la.z); id = vec3(ce, 1.0); } else if (la.y < la.z) { g = e1; mn = la.y; md = min(la.x, la.z); id = vec3(ce, 2.0); } else { g = e2; mn = la.z; md = min(la.x, la.y); id = vec3(ce, 3.0); }
          float seam = min(md - mn, mn) * 0.75; vec3 tone = vec3(star ? 1.18 : 0.88);
          if (star) { vec3 hs = cmH(vec3(st.xy, 11.0)); if (st.z < 0.9 && hs.x < ${f(o.amberK ?? 0.22)}) tone = ${v3(o.amber ?? '#e0912a')} * 1.15; }
          else { vec2 eo = came.x > 0.5 ? e0 : (came.y > 0.5 ? e1 : e2), hc = ce - eo * 0.5773503; float lo = came.x > 0.5 ? la.x : (came.y > 0.5 ? la.y : la.z); vec3 hh = cmH(vec3(floor(hc * 4.0 + 0.5), 17.0));
            if (hh.x < ${f(o.pane ?? 0.26)}) { if (lo > 0.36) { g = (hh.yz - 0.5) * 0.5; seam = (lo - 0.36) * 0.8660254; id = vec3(hc, 5.0); } else { g = eo; seam = min(lo, min(0.36 - lo, 9.0)) * 0.8660254; id = vec3(ce, 6.0); } } }
          vec3 hf = cmH(floor(id * 16.0 + 0.5));
          // the piece as a plane mirror
          vec2 w = (hf.yz - 0.5) * dot(q - ce, (hf.zx - 0.5) * 2.0) * ${f(o.bow ?? 0.5)} + g * ${f(o.tilt ?? 0.3)} + (hf.xy - 0.5) * ${f(2 * (o.loose ?? 0.1))}; vec3 n = normalize(N + ta * w.x + tb * w.y), r = reflect(V, n);
          r = normalize(r * 6.0 + (vWp - cameraPosition) * 0.7); vec3 L = cmRoom(r) * (0.95 + 0.7 * hf.z) * mix(vec3(0.95, 1.0, 1.04), vec3(1.05, 1.0, 0.92), hf.x);
          // far away: groups of pieces that stay a few pixels wide, their light close to the mean of the room
          float lv = max(0.0, floor(log2(max(px * 5.0, 1.0)))), ls = exp2(lv) * 1.5; vec3 ho = cmH(vec3(floor(q / ls), lv)); vec3 nf = normalize(N + ta * (ho.x - 0.5) * 0.24 + tb * (ho.y - 0.5) * 0.24), rf = reflect(V, nf);
          vec3 mean = mix(${v3(R.wall)}, ${v3(R.gold)}, 0.22) * 0.8 * (0.78 + 0.4 * smoothstep(-0.5, 0.6, rf.y)) * (0.84 + 0.32 * ho.z); mean += ${v3(R.lamp)} * 2.2 * smoothstep(0.94, 1.0, fract(ho.x * 5.0 + dot(V, vec3(2.3, 3.1, 2.7)) * (1.0 + ho.y)));
          float cw = ${f((o.cameW ?? 0.008) / s / 2)}, ln = (1.0 - smoothstep(cw - px * 0.5, cw + px, dc)) * min(1.0, cw * 2.2 / px), hl = (1.0 - smoothstep(0.0, ${f(0.0007 / s)} + px, seam)) * min(1.0, ${f(0.0028 / s)} / px);
          cmL = mix(mean, L * tone, near); cmL = mix(cmL, ${v3(o.seam ?? '#4a4436')} * 0.5, hl * 0.75 * near); cmLine = ln * (1.0 - smoothstep(0.2, 0.7, px) * 0.6);
          // the bevelled edge of the glass takes the light beside the line
          cmL += ${v3(R.lamp)} * 0.35 * near * step(0.8, hf.y) * smoothstep(cw + 0.06, cw + 0.03, dc) * smoothstep(cw, cw + 0.02 + px, dc);
          cmL *= diffuseColor.rgb; diffuseColor.rgb = mix(vec3(0.02), ${v3(o.came ?? '#1c2620')}, cmLine); }`)
      .replace('void main() {', `// the nearest star's middle (net units), and how far it is
        vec4 cmStar(vec2 c) { vec2 t = vec2(c.x / 3.0, (c.y - c.x * 0.5773503) / 3.4641016), b = floor(t); float bd = 9.0; vec2 bc = c; for (int i = 0; i < 4; i++) { vec2 k = b + vec2(float(i - (i / 2) * 2), float(i / 2)), q = vec2(k.x * 3.0, k.x * 1.7320508 + k.y * 3.4641016); float d = length(c - q); if (d < bd) { bd = d; bc = k; } } return vec4(bc, bd, 0.0); }
        void main() {`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(0.35, 0.6, cmLine);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = 0.0;')
      .replace('#include <opaque_fragment>', 'outgoingLight = mix(cmL * envMapIntensity, outgoingLight + diffuseColor.rgb * 0.25, cmLine);\n#include <opaque_fragment>');
  };
  const id = 'shrine-cut-' + JSON.stringify([s, o.tilt, o.loose, o.bow, o.came, o.cameW, o.seam, o.amber, o.amberK, o.pane, R]); m.customProgramCacheKey = () => id;
  return m;
}

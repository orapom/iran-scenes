// The land mesh (a polar grid around the camera, so detail is spread evenly over the screen) and its material.
// The beach: red ochre sand (the island's "gelak"), darker and glossy where the swash has wet it, with drifts of
// black, glittering iron sand along the tide line and a scatter of grit; the swash itself runs up and back, red with
// the soil it carries. The cliffs: pale buff and grey-green marl streaked white with salt, with beds of red ochre,
// maroon and violet-brown, fluted by rain into ribs and gullies, on aprons of fallen rubble; the hills behind in the
// island's rainbow of reds, ochres and greys. Colour and relief are worked out per pixel from the world position.
import { BufferGeometry, Float32BufferAttribute, Uint32BufferAttribute, Mesh, MeshStandardMaterial, Color, Vector3 } from 'three';
import { smooth, simplex2 } from './noise.js';

const DEG = Math.PI / 180;
const C = {
  sand: new Color('#dc9e86'), sandPale: new Color('#e8bea6'), sandDark: new Color('#6c2a20'), sandBrown: new Color('#a4604a'),
  buff: new Color('#b8926a'), grey: new Color('#8a837e'), greyGreen: new Color('#857f6c'), ochre: new Color('#c27238'),
  red: new Color('#8c2a24'), crimson: new Color('#9c2228'), rust: new Color('#9c3a2e'), maroon: new Color('#561c20'),
  violet: new Color('#5a434b'), brown: new Color('#5e4636'), salt: new Color('#ddd8ce'), head: new Color('#4e3c34'), yellow: new Color('#c4a45e'),
};

export const U = {
  uTime: { value: 0 }, uNight: { value: 0 }, uGlow: { value: 0 }, uBW: { value: 16 },
  uHaze: { value: new Color() }, uHazeK: { value: 0.0011 }, uSunDir: { value: new Vector3(0, 1, 0) }, uSunCol: { value: new Color() },
};

export function landMaterial(tex) {
  const m = new MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0 });
  const uni = { uDetail: { value: tex.detail }, uDetailN: { value: tex.normal } };
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U, uni);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>
        attribute vec4 aGeo; attribute vec2 aGeo2; varying vec4 vGeo; varying vec2 vGeo2; varying vec3 vW; varying vec3 vN; varying float vDist;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vGeo = aGeo; vGeo2 = aGeo2; vW = position; vN = normal; vDist = length(position - cameraPosition);`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform sampler2D uDetail; uniform sampler2D uDetailN;
        uniform vec3 uHaze; uniform float uHazeK; uniform float uNight; uniform float uTime; uniform float uGlow; uniform float uBW; uniform vec3 uSunDir; uniform vec3 uSunCol;
        varying vec4 vGeo; varying vec2 vGeo2; varying vec3 vW; varying vec3 vN; varying float vDist;
        float gPath; vec3 gBio; float gWet; float gFilm; float gCliff; vec3 gBump; float gNear; float gGlint; float gPrint; vec2 gPrintG;
        // where the swash reaches (inland distance, m) at this spot along the shore and this moment: the waves come
        // every ~7 s, run up a few metres and slide back; each part of the shore is a little out of step
        float swash(float s, float t) {
          float ph = t * 0.88 - s * 0.045 + texture2D(uDetail, vec2(s * 0.004, 0.31)).a * 6.0;
          float w = 0.5 + 0.5 * sin(ph);
          float big = 0.6 + 0.6 * texture2D(uDetail, vec2(s * 0.002 + floor(ph / 6.2832) * 0.137, 0.71)).a;
          return 0.3 + 3.2 * big * w * w;
        }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 wn = normalize(vN);
        vec2 wp = vW.xz;
        float d = vGeo.x, cl = vGeo.y, ta = vGeo.z;
        gCliff = cl;
        gNear = 1.0 - smoothstep(6.0, 45.0, vDist);
        float mid = 1.0 - smoothstep(60.0, 500.0, vDist);
        vec3 c = diffuseColor.rgb;
        gBump = vec3(0.0); gPath = 0.0; gBio = vec3(0.0); gWet = 0.0; gFilm = 0.0; gGlint = 0.0; gPrint = 0.0; gPrintG = vec2(0.0);
        vec4 dA = texture2D(uDetail, wp * 0.15);
        vec4 dB = texture2D(uDetail, wp * 0.02 + 0.37);
        float wall = smoothstep(0.85, 0.45, wn.y);
        // --- the beach: mottled red sand, grit and pebbles, black iron sand on the tide lines, the wet band and the swash
        float beach = (1.0 - cl) * (1.0 - ta) * step(-1.0, d);
        if (beach > 0.01) {
          vec4 dC = texture2D(uDetail, wp * 1.1 + 0.11);
          vec4 dD = texture2D(uDetail, wp * 4.0 + 0.53);
          vec3 b = c * (0.9 + 0.16 * dB.a + 0.06 * (dA.r - 0.5) * mid);
          b *= mix(1.0, 0.94 + 0.12 * dC.r, gNear);
          // grit and small stones: some pale (salt, gypsum), some dark (iron), some grey
          float sp = smoothstep(0.55, 0.85, dC.b) * gNear;
          b = mix(b, mix(vec3(0.62, 0.55, 0.5), vec3(0.17, 0.13, 0.12), step(0.5, dD.g)), sp * 0.4);
          // black iron sand: drawn out in streaks along the shore, mostly on the upper beach and tide lines
          float ln = texture2D(uDetail, vec2(d * 0.09 + dA.a * 0.25, vW.z * 0.004)).g;
          float blk = smoothstep(0.55, 0.8, ln) * smoothstep(1.0, 2.5, d) * (0.5 + 0.5 * dB.r);
          blk = max(blk, smoothstep(0.62, 0.8, dB.a) * 0.6 * smoothstep(6.0, 9.0, d));
          b = mix(b, vec3(0.3, 0.2, 0.18), blk * 0.3 * (1.0 - smoothstep(2.0, 4.0, d)));
          gGlint = blk + sp * 0.4;
          // wet sand: the band the waves reach, darker and glossy; the swash film over it, red with the island's soil
          float t = uTime, sw = swash(vW.z * -1.0, t), reach = 0.3 + 4.0 * (0.6 + 0.6 * texture2D(uDetail, vec2(-vW.z * 0.002, 0.71)).a);
          gWet = smoothstep(reach + 1.2, reach - 0.6, d + (dA.r - 0.5) * 0.8);
          gFilm = smoothstep(sw + 0.05, sw - 0.25, d + (dA.r - 0.5) * 0.4);
          b = mix(b, b * vec3(0.55, 0.36, 0.33), gWet);
          // the shingle line: dark grey grit and iron sand sorted along the top of the swash
          float sh = smoothstep(0.6, 1.4, d) * (1.0 - smoothstep(7.0, 10.0, d + (dB.r - 0.5) * 3.0));
          b = mix(b, vec3(0.12, 0.1, 0.095) * (0.7 + 0.6 * dC.r), sh * 0.9 * (0.7 + 0.3 * dA.a));
          gGlint += sh * 0.6;
          vec3 film = mix(vec3(0.42, 0.17, 0.11), vec3(0.32, 0.34, 0.36), smoothstep(0.0, -1.0, d) * 0.4);
          b = mix(b, film * mix(1.0, 0.4, uNight), gFilm * (0.45 + 0.35 * smoothstep(sw, 0.0, d)));
          // the foam at the swash's leading edge, and its lace as it sinks in
          float edge = smoothstep(0.35, 0.0, abs(d - sw + 0.12)) * gFilm;
          float lace = smoothstep(0.55, 0.75, texture2D(uDetail, wp * vec2(0.7, 0.25) + vec2(0.0, t * 0.02)).r) * smoothstep(sw - 1.5, sw, d) * gFilm;
          b = mix(b, vec3(0.86, 0.76, 0.72), clamp(edge * 0.7 + lace * 0.18, 0.0, 1.0) * (1.0 - 0.8 * uGlow));
          // by night the sea sparkle: the leading edge of each swash a broken blue line as it runs up, a glow in the
          // film behind it, then sparks stranded in the wet sand as the water drains back, fading out
          if (uGlow > 0.001) {
            float ph = t * 0.88 - vW.z * -0.045 + texture2D(uDetail, vec2(-vW.z * 0.004, 0.31)).a * 6.0;
            float wave = floor((ph - 1.5708) / 6.2832), tS = (ph - 1.5708 - wave * 6.2832) / 0.88;
            float up = smoothstep(-0.1, 0.5, cos(ph));                                  // running up the beach
            float pat = smoothstep(0.35, 0.75, texture2D(uDetail, vec2(-vW.z * 0.06 + wave * 0.31, wave * 0.17)).g)
              * (0.25 + smoothstep(0.35, 0.75, texture2D(uDetail, wp * vec2(1.2, 2.5) + wave * 0.41).r));
            float lineL = smoothstep(0.22, 0.0, abs(d - sw + 0.08)) * gFilm * (0.4 + 1.2 * up);
            float laceL = smoothstep(0.5, 0.72, texture2D(uDetail, wp * vec2(0.9, 0.35) + wave * 0.13).r) * gFilm * smoothstep(sw - 2.5, sw, d);
            vec2 cl2 = floor(wp * 22.0);
            float hc = fract(sin(dot(cl2, vec2(127.1, 311.7)) + wave * 7.7) * 43758.5);
            float strand = step(0.93, hc) * smoothstep(0.4, 0.1, length(fract(wp * 22.0) - 0.5)) * gWet * (1.0 - gFilm)
              * smoothstep(sw + 2.0, sw + 0.1, d) * exp(-max(0.0, tS - 3.5) / 1.4) * (0.6 + 0.4 * sin(t * 9.0 + hc * 40.0));
            float gapL = smoothstep(0.4, 0.6, texture2D(uDetail, vec2(-vW.z * 0.045 + wave * 0.53, 0.13 + wave * 0.29)).b);
            lineL *= mix(0.1, 1.0, gapL);
            float gl = (lineL * 1.3 + laceL * 0.55 * (0.4 + up)) * pat * 1.9 + strand * 1.3;
            gl *= 0.5 + 1.0 * exp(-max(0.0, tS - 0.6) / 1.2);                         // brightest as the bore arrives
            gBio = mix(vec3(0.03, 0.3, 1.0), vec3(0.16, 0.62, 1.0), clamp(gl * 0.45 - 0.2, 0.0, 1.0)) * gl * 2.6 * uGlow;
            // the faint blue light it throws on the wet sand nearby
            gBio += vec3(0.02, 0.09, 0.22) * uGlow * gWet * (0.25 + 0.75 * exp(-tS / 1.5)) * smoothstep(sw + 3.0, sw, d) * 0.6;
          }
          // footprints: two trails of walkers along the strand, each print a shallow scoop with a little rim
          gPrint = 0.0;
          if (vDist < 40.0) {
            // each print: a deeper ball and toes ahead, a narrower arch, a round heel; turned out a little and wobbling
            // step to step, some deep and crisp, most shallow and softened by the wind (x44)
            for (int k = 0; k < 2; k++) {
              float fk = float(k), sl = -vW.z, stride = 0.72 + 0.08 * fk;
              float i = floor(sl / stride), side = mod(i, 2.0) * 2.0 - 1.0;
              float hh = fract(sin(i * 12.9898 + fk * 7.1) * 43758.5);
              float sc = (i + 0.5) * stride + (fract(hh * 5.3) - 0.5) * 0.12;
              float dc = 6.0 + fk * 4.5 + 1.6 * sin(sc * 0.045 + fk * 2.0) + 0.7 * sin(sc * 0.13 + fk) + side * (0.12 + 0.05 * fract(hh * 9.1));
              float ang = side * (0.12 + 0.18 * fract(hh * 3.7)) + 0.1 * sin(sc * 0.3);
              vec2 q0 = vec2(d - dc, sl - sc); q0 = mat2(cos(ang), -sin(ang), sin(ang), cos(ang)) * q0;
              float ball = length(vec2(q0.x / 0.052, (q0.y - 0.06) / 0.075));
              float heel = length(vec2(q0.x / 0.04, (q0.y + 0.085) / 0.045));
              float arch = length(vec2((q0.x - side * 0.012) / 0.03, q0.y / 0.1));
              float r = min(min(ball, heel * 1.05), arch * 1.25);
              float soft = 0.25 + 0.6 * fract(hh * 17.3);                                       // wind-softened edge
              float depth = (0.35 + 0.65 * fract(hh * 23.1)) * step(0.3, hh);
              float pr = (1.0 - smoothstep(1.0 - soft, 1.0, r)) * depth * (0.8 + 0.2 * smoothstep(1.0, 0.3, ball));
              float rim = smoothstep(0.95, 1.1, r) * (1.0 - smoothstep(1.1, 1.1 + soft * 1.2, r)) * depth;
              gPrint += pr - rim * 0.35;
              gPrintG += q0 / 0.08 * (pr * 0.9 - rim * 0.5) * 0.4;
            }
            gPrint *= 1.0 - gWet;
            b *= 1.0 - 0.2 * max(gPrint, 0.0) + 0.07 * max(-gPrint, 0.0);
          }
          // shells and bits of coral: tiny white flecks here and there
          vec2 shc = floor(wp * 3.0); float shh = fract(sin(dot(shc, vec2(41.3, 289.1))) * 43758.5);
          vec2 shq = fract(wp * 3.0) - 0.5 - (vec2(fract(shh * 13.1), fract(shh * 7.7)) - 0.5) * 0.6;
          float shell = step(0.965, shh) * (1.0 - smoothstep(0.03, 0.06, length(shq * vec2(1.0, 1.6)))) * gNear * (1.0 - gFilm);
          b = mix(b, vec3(0.86, 0.82, 0.76), shell);
          c = mix(c, b, beach);
        }
        // --- the cliffs and rubble: triplanar (the faces' own planes, so nothing swirls), broken-rock mottling, joints,
        // salt bloom in streaks, dark gully floors; the colour of the beds comes per vertex
        if (cl + ta > 0.01 || (vDist < 110.0 && d > uBW - 1.0)) {
          // biplanar: the ground plane and the face along the shore (cheaper than three planes; the slope faces the sea)
          float wy = smoothstep(0.45, 0.8, wn.y);
          vec2 sideUV = abs(wn.x) > abs(wn.z) ? vW.zy : vW.xy;
          #define BI(sc, off) mix(texture2D(uDetail, sideUV * sc + off), texture2D(uDetail, vW.xz * sc + off), wy)
          vec4 tA = BI(0.11, 0.0), tB = BI(0.42, 0.3), tC = BI(1.5, 0.7);
          vec3 rc = c;
          // weathered rock and soil: blotches, fine grain, a few dark joints on the steep faces
          rc *= 0.9 + 0.14 * tA.a + 0.12 * (tB.r - 0.5) * mid + 0.12 * (tC.r - 0.5) * gNear;
          float joint = smoothstep(0.06, 0.0, abs(tB.g - 0.5)) * wall * mid;
          rc *= 1.0 - 0.15 * joint;
          rc *= mix(1.0, 0.86, smoothstep(0.4, 0.1, wn.y) * 0.8);
          rc = mix(rc, rc * 1.1 + vec3(0.03, 0.02, 0.01), smoothstep(0.75, 0.95, wn.y) * cl * 0.5);
          // gully floors: darker, wetter-looking red with a pale runnel of salt washed down the middle
          float gu = vGeo2.x;
          rc = mix(rc, rc * vec3(0.8, 0.72, 0.72), smoothstep(0.3, 1.5, gu) * 0.6);
          rc = mix(rc, vec3(0.82, 0.78, 0.74), smoothstep(1.4, 2.4, gu) * smoothstep(0.45, 0.7, tB.a) * 0.6);
          // salt and gypsum: broad white crusts with ragged edges, lying in hollows and on the soft beds (not speckles)
          // (projected on the face's own plane like the rest, so the crusts do not run down the steep faces in streaks;
          // they follow the beds a little: a gypsum bed shows as a broad, sharply bounded white exposure, n20)
          float big = BI(0.009, vec2(0.31, 0.77)).a;
          float bedW = smoothstep(0.55, 0.75, texture2D(uDetail, vec2(vW.y * 0.045 + vW.z * 0.002, 0.57)).a);
          float cf = big * 0.6 + tA.a * 0.24 + tB.a * 0.1 + gu * 0.04 + bedW * 0.12;
          float crust = smoothstep(0.645, 0.665, cf) * (0.8 + 0.2 * tC.r);
          float pinkH = smoothstep(0.58, 0.64, cf) * (1.0 - crust);
          vec3 rb = c * (0.88 + 0.2 * tB.r);                                    // scree: rock colours, grainy
          
          // thin beds on the steeper faces: pale buff, white gypsum, purple-grey and dark maroon, a hand to a metre thick,
          // dipping gently ahead and wavering, broken where the face is covered by washed-down soil
          {
            float layS = vW.y * 0.33 - vW.z * 0.03 + vW.x * 0.012 + (tA.a - 0.5) * 0.45;
            vec4 bb = texture2D(uDetail, vec2(layS * 0.07, 0.21 + vW.z * 0.0005));
            float bandK = smoothstep(0.72, 0.5, wn.y) * (0.4 + 0.6 * smoothstep(0.35, 0.6, tA.g)) * (1.0 - smoothstep(250.0, 900.0, vDist));
            rc = mix(rc, vec3(0.7, 0.56, 0.42), smoothstep(0.66, 0.74, bb.r) * 0.5 * bandK);
            rc = mix(rc, vec3(0.8, 0.78, 0.74), smoothstep(0.68, 0.75, bb.g) * 0.6 * bandK);
            rc = mix(rc, vec3(0.33, 0.25, 0.28), smoothstep(0.3, 0.22, bb.b) * 0.55 * bandK);
            rc = mix(rc, vec3(0.28, 0.1, 0.11), smoothstep(0.27, 0.2, bb.r) * 0.5 * bandK);
          }
          c = mix(c, rc, cl);
          c = mix(c, rb, ta * (1.0 - cl));
          c = mix(c, c * 0.9 + vec3(0.14, 0.06, 0.05), pinkH * 0.2 * (cl + ta));
          // the crust's edge: a thin dark rim where it curls up off the soil, and its own grain of salt crystals
          float rimC = smoothstep(0.628, 0.645, cf) * (1.0 - crust) * clamp(cl + ta, 0.0, 1.0);
          c *= 1.0 - 0.3 * rimC * (1.0 - smoothstep(60.0, 200.0, vDist));
          c = mix(c, vec3(0.84, 0.81, 0.77) * (0.8 + 0.2 * tC.r) * (0.9 + 0.12 * tB.g), crust * 0.85 * clamp(cl + ta, 0.0, 1.0) * (1.0 - 0.75 * smoothstep(200.0, 500.0, vDist)));
          // close to us: crimson gelak soil, grainy, with dark and pale grit (only where it can be seen as grit)
          float nf = (1.0 - smoothstep(20.0, 110.0, vDist)) * (1.0 - smoothstep(0.55, 0.95, cl * step(0.6, 1.0 - wn.y)));
          if (nf > 0.01) {
            vec3 soil = mix(c, mix(vec3(0.5, 0.1, 0.08), vec3(0.36, 0.11, 0.12), smoothstep(0.3, 0.7, tB.g)), 0.62 * (1.0 - crust));
            soil *= 0.93 + 0.1 * tC.r;
            // pitted crust: small cavities with dark iron grit lodged in them, and the odd pale fleck (n18)
            vec4 tP = texture2D(uDetail, (wy > 0.5 ? vW.xz : sideUV) * 3.1 + 0.19);
            float pit = smoothstep(0.62, 0.72, tP.b) * (1.0 - crust);
            soil = mix(soil, vec3(0.16, 0.1, 0.1), pit * 0.7);
            gGlint = max(gGlint, pit * 0.6 + smoothstep(0.6, 0.7, tP.r) * 0.5);
            c = mix(c, soil, nf * clamp(ta + cl + smoothstep(uBW - 1.0, uBW + 2.0, d), 0.0, 1.0));
            gNear = max(gNear, nf * 0.7);
          }
          // the slope's dusty bloom (x62): a whitish-pink film of salt and dust over the maroon in drifts, and patches
          // of purple-grey and grey rock; the whole slope a little duller than fresh gelak
          {
            float slp = clamp(cl + ta, 0.0, 1.0) * (1.0 - crust);
            float bloom = smoothstep(0.45, 0.75, tA.g * 0.5 + tB.b * 0.5) * smoothstep(0.3, 0.7, tC.g);
            c = mix(c, vec3(0.6, 0.47, 0.46), bloom * 0.3 * slp * (1.0 - smoothstep(120.0, 300.0, vDist)));
            float pg = smoothstep(0.66, 0.7, BI(0.035, vec2(0.61, 0.13)).b + (tB.r - 0.5) * 0.08);
            c = mix(c, vec3(0.3, 0.24, 0.26) * (0.75 + 0.45 * tC.r), pg * 0.6 * slp);
            c = mix(c, vec3(dot(c, vec3(0.3, 0.55, 0.15))), 0.14 * slp);
          }
          // the path up the slope: trodden, paler and smoother, no crust
          float pc = 22.0 + (-vW.z - 20.0) * 0.55;
          float path = (1.0 - smoothstep(0.35, 0.75, abs(d - pc) + (tB.r - 0.5) * 0.4)) * smoothstep(10.0, 22.0, -vW.z) * (1.0 - smoothstep(95.0, 110.0, -vW.z));
          c = mix(c, vec3(0.62, 0.34, 0.27) * (0.92 + 0.12 * tC.r), path * 0.85);
          gPath = path;
          // fine relief: grain and little runnels only (the lumps are in the mesh)
          vec3 sn2 = mix(texture2D(uDetailN, sideUV * 1.3 + 0.5).xyz, texture2D(uDetailN, vW.xz * 1.3 + 0.5).xyz, wy) * 2.0 - 1.0;
          // crumbs: the soil is a crust of clods and grit, not a smooth skin (x62, n10)
          vec3 sn3 = texture2D(uDetailN, (wy > 0.5 ? vW.xz : sideUV) * 4.3 + 0.17).xyz * 2.0 - 1.0;
          gBump = vec3(sn2.xy * (0.3 * mid + 0.5 * gNear) + sn3.xy * 0.6 * gNear, 0.0) * max(cl, ta * 0.8) * (1.0 - 0.6 * crust) * (1.0 - path);
          // the hollows between clods hold shade even under a high sun
          c *= 1.0 - (0.35 * smoothstep(0.15, 0.6, length(sn3.xy)) * gNear + 0.2 * smoothstep(0.2, 0.7, length(sn2.xy)) * mid) * max(cl, ta) * (1.0 - crust);
        }
        float lum = dot(c, vec3(0.3, 0.55, 0.15));
        c = mix(c, vec3(lum) * vec3(0.98, 0.97, 1.0), 0.65 * uNight);
        diffuseColor.rgb = c;`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor = mix(roughnessFactor, 0.86, gWet);
        roughnessFactor = mix(roughnessFactor, mix(0.55, 0.75, uGlow), gFilm);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        {
          vec3 Nw = normalize(vN);
          vec3 Tw = normalize(cross(vec3(0.0, 1.0, 0.0), Nw) + vec3(1e-4, 0.0, 0.0));
          vec3 Tv = normalize((viewMatrix * vec4(Tw, 0.0)).xyz), Bv = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
          // broken rock: the faces of the mesh itself, unsmoothed, so the slope reads as angular blocks and ledges
          vec3 fN = normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition)));
          normal = normalize(mix(normal, fN, gCliff * 0.3 * smoothstep(90.0, 200.0, vDist) * (1.0 - smoothstep(300.0, 800.0, vDist))));
          normal = normalize(normal + (gBump.x * Tv + gBump.y * Bv) * 0.3);
          // the sand: grain, footprints and little runnels; flattened under the swash
          vec3 Xv = normalize((viewMatrix * vec4(1.0, 0.0, 0.0, 0.0)).xyz), Zv = normalize((viewMatrix * vec4(0.0, 0.0, -1.0, 0.0)).xyz);
          vec3 dn = texture2D(uDetailN, vW.xz * 0.15).xyz * 2.0 - 1.0;
          vec3 dn2 = texture2D(uDetailN, vW.xz * 1.1 + 0.11).xyz * 2.0 - 1.0;
          vec3 dn3 = texture2D(uDetailN, vW.xz * 0.6 + 0.21).xyz * 2.0 - 1.0;
          float flat_ = smoothstep(0.55, 0.9, Nw.y);
          vec2 g = dn2.xy * 0.1 * gNear + dn3.xy * 0.03 * (1.0 - gCliff);
          // wind ripples on the dry upper beach, a hand's breadth apart, crests running along the shore
          float rp = sin(vGeo.x * 9.0 + dn.x * 3.0 + vW.z * 0.4) * smoothstep(5.0, 9.0, vGeo.x) * (1.0 - gCliff) * 0.15;
          g.x += rp * 0.12 * gNear;
          g += gPrintG * 0.9;
          g *= 1.0 - 0.85 * gFilm;
          normal = normalize(normal + (g.x * Xv + g.y * Zv) * flat_ * (1.0 - smoothstep(150.0, 600.0, vDist)) * (1.0 - 0.75 * max(gCliff, vGeo.z)));
        }`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        // glints: iron sand and mica catch the sun (or the moon) in sparks that come and go as the eye moves
        {
          vec3 vv = normalize(cameraPosition - vW);
          vec2 cell = floor(vW.xz * 60.0);
          float h = fract(sin(dot(cell, vec2(12.9898, 78.233))) * 43758.5453);
          vec3 fn = normalize(vec3(fract(h * 7.13) - 0.5, 1.2, fract(h * 3.71) - 0.5));
          vec3 hv = normalize(uSunDir + vv);
          float sp = pow(max(0.0, dot(fn, hv)), 600.0) * step(0.82, h) * gGlint * (1.0 - smoothstep(4.0, 30.0, vDist));
          sp *= smoothstep(0.32, 0.12, length(fract(vW.xz * 60.0) - 0.5));          // round grains, not square cells
          reflectedLight.directSpecular += uSunCol * sp * 3.0 * (1.0 - gFilm);
          // the wet sand and the film of the swash mirror the sky, and by night carry a sheen of moonlight
          float wf = max(gWet * 0.6, gFilm);
          float fr = 0.04 + 0.96 * pow(1.0 - max(0.0, dot(vv, vec3(0.0, 1.0, 0.0))), 5.0);
          vec3 rv = reflect(-vv, vec3(0.0, 1.0, 0.0));
          float ms = pow(max(0.0, dot(normalize(rv * vec3(1.0, 1.0, 1.0)), normalize(uSunDir * vec3(1.0, 0.25, 1.0)))), 6.0);
          reflectedLight.indirectSpecular += (uHaze * fr * 0.08 + uSunCol * ms * mix(0.0, 0.5, uNight) * (1.0 - 0.6 * uGlow)) * wf;
          totalEmissiveRadiance += gBio * (1.0 - smoothstep(150.0, 450.0, vDist));
        }`)
      .replace('#include <fog_fragment>', `
        #ifdef USE_FOG
          float hz = 1.0 - exp(-uHazeK * vFogDepth);
          gl_FragColor.rgb = mix(gl_FragColor.rgb, uHaze, clamp(hz, 0.0, 0.92));
        #endif`);
  };
  m.customProgramCacheKey = () => 'hormuz-land';
  return m;
}

function upright(g) {
  g.computeVertexNormals();
  const n = g.attributes.normal; let s = 0; for (let i = 0; i < n.count; i += 97) s += n.getY(i);
  if (s < 0) { const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t; } g.computeVertexNormals(); }
}

export function landMesh(K, mat, { A0 = -64 * DEG, A1 = 56 * DEG, nA = 540, R0 = 1.0, R_END = 1250, cx = 0, cz = 0 } = {}) {
  const radii = [];
  for (let r = R0; r < 50; r *= 1.016) radii.push(r);
  for (let r = 50; r < 400; r += 1.2 + (r - 50) * 0.006) radii.push(r);
  for (let r = 400; r < R_END; r *= 1.0065) radii.push(r);
  radii.push(R_END);
  const nR = radii.length - 1;
  const V = (nA + 1) * (nR + 1), pos = new Float32Array(V * 3), geo = new Float32Array(V * 4), geo2 = new Float32Array(V * 2);
  const info = { s: new Float32Array(V), dd: new Float32Array(V), top: new Float32Array(V), H: new Float32Array(V), yb: new Float32Array(V), far: new Float32Array(V) };
  const o = {};
  let k = 0;
  for (let j = 0; j <= nR; j++) {
    const r = radii[j];
    for (let i = 0; i <= nA; i++, k++) {
      const az = A0 + (A1 - A0) * i / nA, x = cx + Math.sin(az) * r, z = cz - Math.cos(az) * r;
      const y = K.land(x, z, o);
      pos[k * 3] = x; pos[k * 3 + 1] = y; pos[k * 3 + 2] = z;
      geo2[k * 2] = o.gully || 0; geo2[k * 2 + 1] = o.fan || 0; info.s[k] = o.s; info.dd[k] = o.d;
      geo[k * 4] = o.d; geo[k * 4 + 1] = o.cliff; geo[k * 4 + 2] = o.talus; geo[k * 4 + 3] = o.top;
      info.top[k] = o.top; info.H[k] = o.H; info.yb[k] = o.yb; info.far[k] = o.far;
    }
  }
  const idx = new Uint32Array(nA * nR * 6); let n = 0;
  for (let j = 0; j < nR; j++) for (let i = 0; i < nA; i++) {
    const a = j * (nA + 1) + i, b = a + 1, c = a + nA + 1, d = c + 1;
    idx[n++] = a; idx[n++] = c; idx[n++] = b; idx[n++] = b; idx[n++] = c; idx[n++] = d;
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setIndex(new Uint32BufferAttribute(idx, 1));
  upright(g);
  // colours: the geology, worked out per vertex at the scale of beds and zones (tens of metres)
  const n1 = simplex2(301), n2 = simplex2(302), n3 = simplex2(303);
  const nor = g.attributes.normal.array, col = new Float32Array(V * 3), c = new Color(), t = new Color(), t2 = new Color();
  for (k = 0; k < V; k++) {
    const x = pos[k * 3], y = pos[k * 3 + 1], z = pos[k * 3 + 2], s = -z;
    const d = geo[k * 4], cl = geo[k * 4 + 1], ta = geo[k * 4 + 2], top = info.top[k];
    const steep = smooth(0.92, 0.55, nor[k * 3 + 1]);
    // the beach: red, browner where the sand is coarser, paler where it has dried out high up
    const v1 = n1(x * 0.03, z * 0.03) * 0.5 + 0.5, v2 = n2(x * 0.008, z * 0.008) * 0.5 + 0.5;
    c.copy(C.sand).lerp(C.sandPale, smooth(5, 12, d) * 0.5 * v1).lerp(C.sandBrown, 0.3 * v2).lerp(C.sandDark, smooth(2, -1, d) * 0.6);
    // the rock, in beds ~2-4 m thick that dip gently ahead: mostly red ochre, crimson and maroon; zones where the beds
    // turn buff, yellow ochre or grey-violet; salt crusting the ledges and streaked down the gullies
    const rel = y - info.yb[k], h = rel / Math.max(10, info.H[k]), far0 = info.far[k];
    const lay = y * 0.33 + s * 0.03 + x * 0.012 + n2(s * 0.004, y * 0.02) * 0.9;
    const bed = n1(lay * 0.85, s * 0.0025 + 3.3), bed2 = n3(lay * 2.1, s * 0.004 + 9.1);
    const zone = n2(s * 0.0045 + 2.0, y * 0.004 + x * 0.002), zone2 = n3(s * 0.006 + 11.0, y * 0.01);
    t.copy(C.red).lerp(C.crimson, smooth(-0.1, 0.5, bed) * 0.8).lerp(C.maroon, smooth(-0.15, -0.6, bed) * 0.85).lerp(C.rust, smooth(0.3, 0.7, bed2) * 0.6);
    // a buff/yellow zone and a grey/violet zone, each still banded
    const zb = smooth(0.38, 0.6, zone), zg = smooth(0.3, 0.55, zone2) * (1 - zb);
    if (zb > 0) t.lerp(bed2 > 0.1 ? C.ochre : bed2 > -0.3 ? C.buff : C.red, zb * 0.7);
    if (zg > 0) t.lerp(bed2 > 0.2 ? C.grey : bed2 > -0.2 ? C.violet : C.maroon, zg * 0.8);
    // thin beds: pale buff, white gypsum, yellow ochre, purple-grey and dark maroon, so the face reads as bands
    // (the thin beds are drawn per pixel in the shader: per vertex they alias into streaks down the radial grid)
    t.lerp(C.red, smooth(0.22, 0.0, h) * 0.5 * cl);                                  // red gelak washed down at the foot
    // the soft lower slope is a mantle of washed-down soil: the beds show only where the face steepens
    t.lerp(t2.copy(C.red).lerp(C.crimson, smooth(0.4, 0.55, v1)).lerp(C.violet, smooth(0.6, 0.75, v1) * 0.7), (1 - steep) * smooth(0.5, 0.2, h) * 0.8 * (1 - far0));
    // (salt and gypsum are drawn in the shader as sharply bounded crusts and beds)
    // the headland ahead (x62): a big rounded hill of yellow ochre above a band of red cliffs, and its seaward ridge
    // of dark grey-brown rock carrying the lone pinnacle
    const far = info.far[k];
    if (far > 0) {
      const ridge = smooth(70, 30, info.dd[k]) * smooth(640, 700, s);                    // the seaward ridge and the pinnacle
      const och = (1 - ridge) * smooth(0.18, 0.4, h);
      t.lerp(C.yellow, far * och * 0.9);
      t.lerp(C.ochre, far * och * 0.35 * (0.5 + 0.5 * bed2));
      t.lerp(C.red, far * smooth(0.25, 0.1, h) * 0.6);
      t.lerp(C.head, far * ridge * 0.85);
    }
    // the hills behind the cliff top: the island's rainbow, in broad patches
    if (top > 0) {
      const hz = n3(x * 0.004, z * 0.004);
      const hc = hz > 0.25 ? C.red : hz > -0.05 ? C.ochre : hz > -0.3 ? C.grey : C.violet;
      t.lerp(hc, top * 0.5);
      t.lerp(C.salt, top * smooth(0.55, 0.8, n1(x * 0.02, z * 0.02)) * 0.5);
    }
    // the rubble: rock colours, a little darker, mixed with the red sand
    const rock = Math.max(cl, top);
    c.lerp(t, Math.min(1, rock + ta * 0.7) * (d > -0.5 ? 1 : 0));
    if (ta > 0 && cl < 0.5) c.lerp(C.sand, ta * 0.08 * (1 - steep));
    col[k * 3] = c.r; col[k * 3 + 1] = c.g; col[k * 3 + 2] = c.b;
  }
  g.setAttribute('color', new Float32BufferAttribute(col, 3));
  g.setAttribute('aGeo', new Float32BufferAttribute(geo, 4));
  g.setAttribute('aGeo2', new Float32BufferAttribute(geo2, 2));
  const mesh = new Mesh(g, mat);
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}

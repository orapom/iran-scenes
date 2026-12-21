// One physically based material for the mosque's stone, plaster, paint and metal, chosen per vertex by a kind code
// (attribute aK), all drawn procedurally in the shader from world position, so nothing tiles: the courses and joints
// of the ashlar, each block a little different in tone, the fine grain of the limestone, weathering streaks under
// ledges, the brown-red chevrons on the main minaret, the ribbed and plated paint of the Green Dome, the White Dome's
// ribbed silver-grey sheathing, gilded finials, lattice screens and the brass lanterns. By night each kind takes the
// floodlighting the night photos show (night01, night04, night06): a warm white wash from below on the walls, the
// minarets lit bright and even to the top with green light rings, the domes lit from the roof, the lattices and
// lantern glass glowing.
import { MeshStandardMaterial, Color } from 'three';
import { noiseTexture } from './noise.js';

export const meta = {
  id: 'prophets-mosque/surface', name: { fa: 'مصالح: سنگ، گچ، رنگ سبز، طلا', en: 'Materials: stone, plaster, green paint, gold' },
  kind: 'material', place: 'prophets-mosque', made: 'code', size: { w: 0, d: 0, h: 0 },
  sources: ['places/prophets-mosque/NOTES.md#colours'], budget: { tris: 2 },
};

// kind codes (aK)
export const K = {
  CREAM: 0,     // the portico and lower walls: pale cream limestone ashlar (day02: #e6d8bf in sun)
  TAN: 1,       // the upper walls: warm tan stone ashlar (day02: #c9a782)
  CHEVRON: 2,   // the main minaret's zigzag band: red-brown on cream
  GREEN: 3,     // the Green Dome's paint over lead plates
  WHITE: 4,     // white plaster / marble (dome bases, kiosks)
  SILVER: 5,    // the White Dome's ribbed silver-grey sheathing
  GOLD: 6,      // gilded finials and crescents
  LATTICE: 7,   // the arch screens (white lattice over dark openings)
  PANEL: 8,     // smooth white marble panels and shafts
  GRANITE: 9,   // lamp columns, plinths
  GREENLIT: 10, // the minarets' green light rings (cream by day)
  GLASS: 11,    // dark window glass
  SAUDI: 12,    // the Saudi fronts: cream marble with two storeys of arched windows
  LANTERN: 13,  // brass-framed lantern glass
  SPIRE: 14,    // the Bab as-Salam minaret's green spire
  WOOD: 15,     // doors
  FABRIC: 16,   // umbrella fabric (off-white with darker diamonds)
  STEEL: 17,    // umbrella masts above the lanterns, barriers' frames
  FENCE: 18,    // the green barrier panels
  STRIPE: 19,   // a minaret shaft with a soft cream zigzag (the Saudi minarets)
  HOTEL: 20,    // the hotels round the precinct
};

export function surface(U, opts = {}) {
  const m = new MeshStandardMaterial({ color: 0xffffff, roughness: 0.8, metalness: 0, vertexColors: false });
  m.envMapIntensity = 1;
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uNight: U.uNight, uLamp: U.uLamp, tNoise: { value: U.noise }, uTime: U.uTime });
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aK; varying float vK; varying vec3 vW; varying vec3 vWN; varying vec2 vUv0; varying vec3 vObj;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vK = aK; vUv0 = uv; vObj = position;
        #ifdef USE_INSTANCING
          vec4 wq = modelMatrix * instanceMatrix * vec4(position, 1.0);
          vWN = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal);
        #else
          vec4 wq = modelMatrix * vec4(position, 1.0);
          vWN = normalize(mat3(modelMatrix) * normal);
        #endif
        vW = wq.xyz;`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform float uNight, uLamp, uTime; uniform sampler2D tNoise;
        varying float vK; varying vec3 vW; varying vec3 vWN; varying vec2 vUv0; varying vec3 vObj;
        float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float nz(vec2 p){ return texture2D(tNoise, p).r; }
        // ashlar: courses ch high, blocks bl long, every other course shifted half a block
        vec4 ashlar(vec2 p, float ch, float bl, float joint){
          float row = floor(p.y / ch); float sx = p.x / bl + (mod(row, 2.0) * 0.5);
          float col = floor(sx); vec2 f = vec2(fract(sx) * bl, fract(p.y / ch) * ch);
          float j = min(min(f.x, bl - f.x), min(f.y, ch - f.y));
          return vec4(h21(vec2(col, row)), smoothstep(0.0, joint, j), col, row);
        }
        vec2 planar(vec3 w, vec3 n){
          vec3 a = abs(n);
          if (a.y > 0.75) return w.xz;
          return a.x > a.z ? vec2(w.z, w.y) : vec2(w.x, w.y);
        }
        float gK; float gRough; float gMetal; vec3 gEmit; float gBump;`)
      .replace('#include <map_fragment>', `#include <map_fragment>
        {
          int k = int(vK + 0.5);
          vec3 n = normalize(vWN);
          vec2 p = planar(vW, n);
          float grain = nz(p * 0.9) * 0.6 + nz(p * 4.7) * 0.4;
          float broad = texture2D(tNoise, vW.xz * 0.011 + vW.y * 0.004).g;
          vec3 c = vec3(0.9); gRough = 0.75; gMetal = 0.0; gEmit = vec3(0.0); gBump = 0.0;
          // a soft dirt streak under every course line and toward the foot of walls
          float foot = 1.0 - 0.1 * exp(-max(vW.y, 0.0) / 0.9);
          if (k == 0 || k == 1 || k == 12) {
            vec4 a = ashlar(p, 0.62, 1.24, 0.028);
            vec3 base = k == 1 ? vec3(0.62, 0.47, 0.34) : vec3(0.80, 0.73, 0.61);
            if (k == 12) base = vec3(0.80, 0.74, 0.64);
            c = base * (0.93 + 0.1 * a.x) * (0.94 + 0.12 * grain) * (0.94 + 0.1 * broad);
            c *= mix(0.72, 1.0, a.y); gBump = 1.0 - a.y; gRough = 0.72 + 0.12 * grain;
            if (k == 12) {
              // two storeys of arched windows, 6.4 m bays, on the Saudi fronts (night04, left)
              float bx = fract(p.x / 6.4) * 6.4 - 3.2; float y = vW.y;
              for (int s = 0; s < 2; s++) {
                float y0 = s == 0 ? 1.4 : 7.4, hh = 3.4, w = 1.25;
                float inside = step(abs(bx), w) * step(y0, y) * step(y, y0 + hh);
                float arch = step(length(vec2(bx, max(y - (y0 + hh), 0.0))), w) * step(y0 + hh, y);
                float win = max(inside, arch);
                float frame = max(step(abs(bx), w + 0.28) * step(y0 - 0.28, y) * step(y, y0 + hh + 0.0), step(length(vec2(bx, max(y - (y0 + hh), 0.0))), w + 0.28) * step(y0 + hh, y)) - win;
                c = mix(c, vec3(0.95, 0.92, 0.86), frame * 0.8);
                c = mix(c, vec3(0.16, 0.15, 0.14) + 0.06 * grain, win);
                gEmit += win * uLamp * vec3(1.0, 0.82, 0.55) * 1.3;
              }
            }
          } else if (k == 2 || k == 19) {
            // zigzag bands round a shaft; the angle round the shaft comes from the object's own x, z
            float ang = atan(vObj.z, vObj.x) / 6.2832;
            float zz = abs(fract(ang * 16.0) - 0.5) * 2.0;
            float band = fract((vW.y + zz * 0.55) / 1.1);
            float chev = step(0.5, band);
            vec3 cr = vec3(0.80, 0.74, 0.63) * (0.95 + 0.1 * grain);
            vec3 br = k == 2 ? vec3(0.45, 0.24, 0.19) : vec3(0.74, 0.66, 0.55);
            c = mix(cr, br * (0.9 + 0.2 * grain), chev); gRough = 0.7;
          } else if (k == 3) {
            // painted lead: the dome's vertical seams (vUv0.x round, 48 sheets), horizontal plate joints, brush marks
            float u = vUv0.x * 48.0, v = vUv0.y * 26.0;
            float seam = smoothstep(0.06, 0.0, abs(fract(u) - 0.5) - 0.44);
            float pj = smoothstep(0.05, 0.0, abs(fract(v + floor(u) * 0.5) - 0.5) - 0.45);
            c = vec3(0.065, 0.22, 0.10) * (0.9 + 0.16 * grain) * (0.94 + 0.12 * h21(floor(vec2(u, v))));
            c *= 1.0 - 0.18 * seam - 0.08 * pj; gBump = seam + 0.5 * pj; gRough = 0.5 + 0.15 * grain;
          } else if (k == 4) {
            c = vec3(0.85, 0.84, 0.81) * (0.95 + 0.07 * grain) * (0.95 + 0.07 * broad); gRough = 0.6;
          } else if (k == 5) {
            float u = vUv0.x * 40.0;
            float rib = smoothstep(0.1, 0.0, abs(fract(u) - 0.5) - 0.4);
            c = vec3(0.80, 0.83, 0.86) * (0.93 + 0.1 * grain); c *= 1.0 - 0.12 * rib; gBump = rib; gRough = 0.38; gMetal = 0.55;
          } else if (k == 6) {
            c = vec3(1.0, 0.76, 0.36) * (0.9 + 0.12 * grain); gRough = 0.24; gMetal = 1.0;
            gEmit = uLamp * vec3(1.0, 0.7, 0.3) * 0.5;
          } else if (k == 7) {
            // white lattice of small diamonds (the arch tympana and the panels under them)
            vec2 q = p * vec2(5.2, 5.2); q = vec2(q.x + q.y, q.x - q.y) * 0.5;
            vec2 f = abs(fract(q) - 0.5);
            float bar = step(0.36, max(f.x, f.y));
            vec3 hole = vec3(0.10, 0.09, 0.08);
            c = mix(hole, vec3(0.9, 0.88, 0.83) * (0.95 + 0.08 * grain), bar); gRough = 0.7;
            gEmit = (1.0 - bar) * uLamp * vec3(1.0, 0.8, 0.52) * 0.9;
          } else if (k == 8) {
            c = vec3(0.84, 0.82, 0.77) * (0.96 + 0.06 * grain); gRough = 0.32;
          } else if (k == 9) {
            float sp = step(0.62, nz(p * 9.0)) * 0.25 + step(0.7, nz(p * 13.0 + 0.3)) * 0.2;
            c = vec3(0.46, 0.37, 0.30) * (0.85 + 0.2 * grain) * (1.0 - sp * 0.5) + vec3(0.1, 0.09, 0.08) * sp; gRough = 0.35;
          } else if (k == 10) {
            c = vec3(0.80, 0.75, 0.65) * (0.95 + 0.08 * grain); gRough = 0.6;
            gEmit = uLamp * vec3(0.04, 0.9, 0.25) * 1.7;
          } else if (k == 11) {
            c = vec3(0.07, 0.08, 0.09); gRough = 0.12; gMetal = 0.3;
            gEmit = uLamp * vec3(1.0, 0.84, 0.6) * 0.5 * step(0.4, h21(floor(vW.xz * 0.3)));
          } else if (k == 13) {
            float fr = step(0.42, max(abs(fract(vUv0.x * 4.0) - 0.5), abs(fract(vUv0.y * 2.0) - 0.5)));
            c = mix(vec3(0.26, 0.29, 0.27), vec3(0.62, 0.44, 0.2), fr); gRough = mix(0.06, 0.35, fr); gMetal = mix(0.4, 1.0, fr);
            gEmit = uLamp * mix(vec3(1.0, 0.96, 0.88) * 5.5, vec3(0.9, 0.6, 0.25) * 0.6, fr);
          } else if (k == 14) {
            c = vec3(0.06, 0.24, 0.11) * (0.9 + 0.1 * grain); gRough = 0.45; gMetal = 0.1;
            gEmit = uLamp * vec3(0.03, 0.75, 0.22) * 0.9;
          } else if (k == 15) {
            c = vec3(0.42, 0.27, 0.14) * (0.85 + 0.25 * nz(vec2(p.x * 9.0, p.y * 0.6))); gRough = 0.5;
          } else if (k == 16) {
            vec2 q = vUv0 * vec2(16.0, 6.0);
            vec2 f = abs(fract(vec2(q.x + q.y, q.x - q.y) * 0.5) - 0.5);
            float dia = step(max(f.x, f.y), 0.16) * step(0.35, vUv0.y);
            float rib = smoothstep(0.03, 0.0, abs(fract(vUv0.x * 8.0) - 0.5) - 0.47);
            c = vec3(0.88, 0.85, 0.78) * (0.95 + 0.06 * grain);
            c = mix(c, vec3(0.42, 0.46, 0.48), dia * 0.45); c *= 1.0 - 0.25 * rib; gRough = 0.85;
            gEmit = uLamp * c * vec3(1.0, 0.92, 0.8) * 0.25;
          } else if (k == 17) {
            c = vec3(0.78, 0.76, 0.72); gRough = 0.4; gMetal = 0.6;
          } else if (k == 18) {
            c = vec3(0.03, 0.30, 0.17) * (0.92 + 0.1 * grain); gRough = 0.55;
          } else if (k == 20) {
            // the hotels round the precinct: pale stone fronts, a window every 2.6 m, storeys 3.4 m; lit at night here and there
            vec2 q = vec2(p.x / 2.6, vW.y / 3.4); vec2 f = fract(q); vec2 id = floor(q);
            float win = step(0.22, f.x) * step(f.x, 0.78) * step(0.25, f.y) * step(f.y, 0.85) * step(4.0, vW.y);
            c = vec3(0.80, 0.74, 0.64) * (0.9 + 0.15 * h21(floor(vW.xz / 30.0)));
            c = mix(c, vec3(0.22, 0.24, 0.26), win * 0.85); gRough = 0.8;
            gEmit = win * uLamp * vec3(1.0, 0.83, 0.6) * step(0.45, h21(id + floor(vW.xz / 30.0))) * 0.9;
          }
          c *= foot;
          diffuseColor.rgb = c;
          gK = float(k);
          // night: floodlights. Walls: a warm wash brightest low down, fading up; minarets and domes evenly lit
          float wash = 0.0; vec3 wc = vec3(1.0, 0.86, 0.66);
          if (k == 0 || k == 7 || k == 8 || k == 12 || k == 15) wash = 0.28 + 0.55 * exp(-max(vW.y - 0.5, 0.0) / 5.0);
          if (k == 1) wash = 0.45 + 0.35 * exp(-max(vW.y - 7.5, 0.0) / 3.0);
          if (k == 2 || k == 19 || k == 4 || k == 10) { wash = 0.75; wc = vec3(1.0, 0.93, 0.82); }
          if (k == 9) wash = 0.25;
          if (k == 3) { wash = 0.95; wc = vec3(0.75, 1.0, 0.75); }
          if (k == 5) { wash = 0.6; wc = vec3(0.9, 0.95, 1.0); }
          if (k == 14) wash = 0.4;
          if (k == 16) wash = 0.4;
          #ifdef FULL_LIT
            // the minarets: floodlit bright and even to the top (night06)
            if (k == 0 || k == 2 || k == 19 || k == 11 || k == 4) { wash = 1.35 + 0.25 * smoothstep(20.0, 60.0, vW.y); wc = vec3(1.0, 0.92, 0.8); }
          #endif
          gEmit += uLamp * c * wc * wash;
        }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = gRough;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = gMetal;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { // joints and seams cut in: tilt the normal a little by the bump's gradient
          float b = gBump; vec2 g = vec2(dFdx(b), dFdy(b));
          normal = normalize(normal + vec3(g * 0.8, 0.0));
        }`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += gEmit;');
  };
  if (opts.lit) m.defines = { FULL_LIT: 1 };
  m.customProgramCacheKey = () => 'pm-surface' + (opts.key || '');
  return m;
}

// Tag every vertex of a geometry with a kind (the aK attribute), so geometries of several kinds merge into one mesh.
import { BufferAttribute } from 'three';
export function tag(geo, k) {
  const n = geo.attributes.position.count;
  geo.setAttribute('aK', new BufferAttribute(new Float32Array(n).fill(k), 1));
  if (!geo.attributes.uv) geo.setAttribute('uv', new BufferAttribute(new Float32Array(n * 2), 2));
  if (geo.index) geo = geo.toNonIndexed();
  return geo;
}

// for the part viewer: the shared uniforms and material, and a night hook for a part's root
export function partU() {
  const U = { uNight: { value: 0 }, uLamp: { value: 0 }, uTime: { value: 0 }, uOpen: { value: 1 }, noise: noiseTexture(128) };
  U.mat = surface(U);
  return U;
}
export function partRoot(U, obj) {
  obj.userData.applyColors = (col, night) => { U.uNight.value = night; U.uLamp.value = Math.min(1, Math.max(0, (night - 0.3) / 0.7)); };
  return obj;
}
// alone: the material on the viewer's ball and block (cream ashlar)
export function build() { return partU().mat; }

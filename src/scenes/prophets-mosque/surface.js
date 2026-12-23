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
  SAUDI: 12,    // the Saudi walls: pale rose-cream ashlar
  LANTERN: 13,  // brass-framed lantern glass
  SPIRE: 14,    // the Bab as-Salam minaret's green spire
  WOOD: 15,     // doors
  FABRIC: 16,   // umbrella fabric (off-white with darker diamonds)
  STEEL: 17,    // umbrella masts above the lanterns, barriers' frames
  FENCE: 18,    // the green barrier panels
  STRIPE: 19,   // a minaret shaft with a soft cream zigzag (the Saudi minarets)
  HOTEL: 20,    // the hotels round the precinct
  PIERCE: 21,   // pierced stone slabs of the parapets (stars and holes)
  IRON: 22,     // thin dark green iron rails
  SLATE: 23,    // the lamps' blue-grey carved block with its row of stars
  ARAB: 24,     // the lamps' granite capital with arabesque relief
  HOLE: 25,     // small dark openings
  SHADE: 26,    // recessed stone in shade
  LEAD: 27,     // the Green Dome's painted lead sheets with raised seams (uv)
  OCHRE: 28,    // the ochre-gold window frames of the White Dome
  BRONZE: 29,   // weathered bronze finials
  GREY: 30,     // the grey stone band of the Saudi minarets
  ABLAQ: 31,    // arch voussoirs, grey and cream by turns (uv.x round the arch, one pair per unit)
  LATT2: 32,    // the triangle-pierced lattice of the south front's tympana
  ROOF: 33,     // pale roof paving
  GREENTILE: 34, // glazed green tile with gold scrolls (no text)
  CRIMSON: 35,  // the deep red band with gold scrolls (no text)
  CITY: 36,     // the streets and yards of the city, seen from the air
  REDWASH: 37,  // the red lime-wash of the old hall's court front
  CARPET: 38,   // the courts' carpets, one to a plane (uv): red in the inner courts, brown-olive outside
  GREYSTAR: 39,   // the lamps' grey stone, plain
  HPAIR: 40, HONE: 41, HGLASS: 42, HTALL: 43, HSTRIP: 44, HWOOD: 45, HARC: 46, HGATE: 47, HSTONE: 48, EARTH: 49, SETTS: 50, CONCRETE: 51,
  // white marble cladding, stair treads, moving steps, lamp panels, green and red roof tiles (ribs run along world x or z), red plaster, basalt, plaster domes, asphalt, patterned setts
  MARBLE: 52, STEP: 53, TREAD: 54, LAMP: 55, GREENROOF: 56, TILE: 57, TERRA: 58, BASALT: 59, ASPHALT: 60, LACE: 61, BRICK: 62, ROUGH: 63, DIAPER: 64, CARVED: 65, BLUETILE: 66,   // the gate houses: tan ashlar with dark joints, rough foot stones, a net of lozenges, plant relief, blue tile
     // bare ground, grey paving and raw concrete (medina/outer-ground.js, east-site.js); the hotels' fronts (medina/hotels.js): paired or single windows, glass grid, tall arches, strips, wooden bays, arcade, portal, plain
};

export function surface(U, opts = {}) {
  const m = new MeshStandardMaterial({ color: 0xffffff, roughness: 0.8, metalness: 0, vertexColors: false });
  m.envMapIntensity = 1;
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uNight: U.uNight, uLamp: U.uLamp, tNoise: { value: U.noise }, uTime: U.uTime, uOpen0: U.uOpen });
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aK; varying float vK; varying vec3 vW; varying vec3 vWN; varying vec2 vUv0; varying vec3 vObj;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vK = aK; vUv0 = uv; vObj = position;
        #ifdef USE_INSTANCING
          vec4 wq = modelMatrix * instanceMatrix * vec4(position, 1.0);
          vWN = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal);
          if (aK > 19.5 && aK < 20.5) vUv0 = vec2(fract(sin(dot(instanceMatrix[3].xz, vec2(12.9898, 78.233))) * 43758.5453), instanceMatrix[1][1]);   // a building's own number, its height
        #else
          vec4 wq = modelMatrix * vec4(position, 1.0);
          vWN = normalize(mat3(modelMatrix) * normal);
        #endif
        vW = wq.xyz;`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform float uNight, uLamp, uTime, uOpen0; uniform sampler2D tNoise;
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
        float gRough; float gMetal; vec3 gEmit; float gBump;`)
      .replace('#include <map_fragment>', `#include <map_fragment>
        {
          int k = int(vK + 0.02); float Lf = max(0.0, vK - float(k)) ;
          vec3 n = normalize(vWN);
          vec2 p = planar(vW, n);
          float grain = nz(p * 0.9) * 0.6 + nz(p * 4.7) * 0.4;
          float broad = texture2D(tNoise, vW.xz * 0.011 + vW.y * 0.004).g;
          vec3 c = vec3(0.9); gRough = 0.75; gMetal = 0.0; gEmit = vec3(0.0); gBump = 0.0;
          // a soft dirt streak under every course line and toward the foot of walls
          float foot = 1.0 - 0.1 * exp(-max(vW.y, 0.0) / 0.9);
          if (k == 0 || k == 1 || k == 12) {
            vec4 a = ashlar(p, 0.62, 1.24, 0.028);
            vec3 base = k == 1 ? vec3(0.56, 0.385, 0.27) : vec3(0.70, 0.60, 0.455);
            if (k == 12) base = vec3(0.62, 0.49, 0.37);
            c = base * (0.9 + 0.15 * a.x) * (0.92 + 0.16 * grain) * (0.92 + 0.14 * broad);
            float jw = clamp(1.0 - fwidth(p.y) * 9.0, 0.0, 1.0); a.y = mix(0.94, a.y, jw);
            c *= mix(0.72, 1.0, a.y); gBump = 1.0 - a.y; gRough = 0.72 + 0.12 * grain;
          } else if (k == 2 || k == 19) {
            // zigzag bands round a shaft; the angle round the shaft comes from the object's own x, z
            float ang = atan(vObj.z, vObj.x) / 6.2832;
            float zz = abs(fract(ang * (k == 2 ? 24.0 : 30.0)) - 0.5) * 2.0;
            float per = k == 2 ? 0.86 : 0.7; float bq = (vObj.y + zz * per * 0.42) / per, aw = fwidth(bq);
            float band = abs(fract(bq) - 0.5) * 2.0;
            float chev = mix(0.5, smoothstep(0.5 - aw * 2.0, 0.5 + aw * 2.0, band), clamp(1.4 - aw * 2.0, 0.0, 1.0));
            if (k == 2) { float py = vObj.y; if (py < 30.75) chev = step(0.35, fract(ang * 48.0)) * step(30.45, py); }
            vec3 cr = vec3(0.71, 0.61, 0.47) * (0.95 + 0.1 * grain);
            vec3 br = k == 2 ? vec3(0.20, 0.065, 0.055) : vec3(0.52, 0.43, 0.33);
            c = mix(cr, br * (0.9 + 0.2 * grain), chev); gRough = 0.7;
          } else if (k == 3 || k == 27) {
            // painted lead: brushed green, darker in the hollows, a little faded and streaked toward the south and top
            float st = nz(vec2(p.x * 1.7, p.y * 0.12)) * 0.6 + nz(vec2(p.x * 5.0, p.y * 0.3)) * 0.4;
            c = vec3(0.054, 0.136, 0.050) * (0.72 + 0.35 * grain + 0.3 * st);
            gRough = 0.62 + 0.15 * grain; gBump = grain * 0.35;
            if (k == 27) {
              float u = vUv0.x * 60.0, v = vUv0.y * 13.0, uw = fwidth(u);   // lead sheets in courses, each its own tone (dome01, tasnim16)
              float seam = 1.0 - smoothstep(0.03, 0.07 + uw, abs(fract(u) - 0.5));
              float hj = 1.0 - smoothstep(0.03, 0.07 + fwidth(v), abs(fract(v + step(0.5, fract(floor(u + 0.5) * 0.5)) * 0.35 + h21(vec2(floor(u + 0.5), 3.0)) * 0.10) - 0.5));
              c *= 0.86 + 0.22 * h21(vec2(floor(u + 0.5), floor(v + 0.5))) + 0.16 * broad; c = mix(c, c * vec3(1.35, 1.12, 1.0), 0.45 * smoothstep(0.45, 0.8, st));
              c = mix(c, c * 0.6, seam * 0.5); c = mix(c, c * 0.72, hj * 0.36); gBump += seam * 0.45 + hj * 0.2;
            }
          } else if (k == 4) {
            c = vec3(0.74, 0.73, 0.70) * (0.95 + 0.07 * grain) * (0.95 + 0.07 * broad); gRough = 0.6;
          } else if (k == 5) {
            float u = vUv0.x * 36.0;
            float rib = 1.0 - smoothstep(0.03, 0.07 + fwidth(u), abs(fract(u) - 0.5));
            c = vec3(0.60, 0.62, 0.655) * (0.88 + 0.2 * grain) * (0.94 + 0.1 * h21(vec2(floor(u + 0.5), 1.0))); c *= 1.0 - 0.3 * rib; gBump = rib * 0.6; gRough = 0.46; gMetal = 0.35;
          } else if (k == 6) {
            c = vec3(0.86, 0.53, 0.17) * (0.82 + 0.3 * grain); gRough = 0.27; gMetal = 1.0;
            gEmit = uLamp * vec3(1.0, 0.66, 0.27) * 0.12;
          } else if (k == 7) {
            // white lattice of small diamonds (the arch tympana and the panels under them)
            vec2 q = p * vec2(5.2, 5.2); q = vec2(q.x + q.y, q.x - q.y) * 0.5;
            vec2 f = abs(fract(q) - 0.5);
            float bar = step(0.36, max(f.x, f.y));
            vec3 hole = vec3(0.10, 0.09, 0.08);
            c = mix(hole, vec3(0.9, 0.88, 0.83) * (0.95 + 0.08 * grain), bar); gRough = 0.7;
            gEmit = (1.0 - bar) * uLamp * vec3(1.0, 0.8, 0.52) * 0.9;
          } else if (k == 8) {
            c = vec3(0.72, 0.655, 0.55) * (0.93 + 0.1 * grain); gRough = 0.42;
          } else if (k == 9) {
            float sp = step(0.62, nz(p * 9.0)) * 0.25 + step(0.7, nz(p * 13.0 + 0.3)) * 0.2;
            float fs = clamp(1.3 - fwidth(p.y) * 30.0, 0.0, 1.0); sp = mix(0.12, sp, fs);
            c = vec3(0.37, 0.265, 0.205) * (0.85 + 0.25 * grain) * (1.0 - sp * 0.6) + vec3(0.07, 0.06, 0.055) * sp; gRough = 0.4;
          } else if (k == 10) {
            c = vec3(0.71, 0.61, 0.47) * (0.93 + 0.1 * grain); gRough = 0.6;
            // lit fluting between a bright foot and a separate bright ring under the cap (night01), not one flat band
            float fl = 0.5 + 0.5 * cos(atan(vObj.z, vObj.x) * 26.0), gv = vUv0.y; fl = mix(0.5, fl, clamp(1.6 - fwidth(atan(vObj.z, vObj.x) * 26.0) * 0.5, 0.0, 1.0));
            gEmit = uLamp * vec3(0.012, 0.62, 0.17) * (0.25 + 1.9 * Lf) * (0.45 + 0.75 * fl) * (0.42 + 0.95 * exp(-gv * 4.0) + 1.1 * smoothstep(0.84, 0.88, gv) * (1.0 - smoothstep(0.95, 0.98, gv))) * (1.0 - 0.75 * smoothstep(0.76, 0.79, gv) * (1.0 - smoothstep(0.82, 0.85, gv))); Lf = 0.0;
          } else if (k == 11) {
            c = vec3(0.07, 0.08, 0.09); gRough = 0.12; gMetal = 0.3;
            gEmit = uLamp * vec3(1.0, 0.84, 0.6) * 0.5 * step(0.4, h21(floor(vW.xz * 0.3)));
          } else if (k == 13) {
            // clear grey-green glass, paler behind where the reflector hangs and with the sky's sheen down one side (tasnim13); at night a cold white light
            float cy = fract(vUv0.y), cx = abs(fract(vUv0.x * 4.0) - 0.5) * 2.0;
            c = mix(vec3(0.13, 0.155, 0.145), vec3(0.40, 0.43, 0.39), smoothstep(0.25, 0.8, cy) * (1.0 - 0.6 * smoothstep(0.3, 0.8, cx))) + 0.10 * smoothstep(0.75, 0.95, cx); gRough = 0.08; gMetal = 0.25;
            // the reflector's louvres behind the glass; round it a pierced gilded border, broad over the top, the glass round-cornered below (p2-lmp01, night01)
            float lv = clamp(1.4 - fwidth(cy) * 22.0, 0.0, 1.0); c *= 1.0 - 0.30 * lv * smoothstep(0.3, 0.7, abs(fract(cy * 13.0) - 0.5) * 2.0) * smoothstep(0.2, 0.3, cy) * (1.0 - smoothstep(0.62, 0.7, cx));
            float cn = length(max(vec2(cx - 0.52, 0.20 - cy) / vec2(0.26, 0.16), 0.0)), bo = max(max(step(0.78, cx), step(0.80, cy)), step(1.0, cn) * step(cy, 0.20)); vec2 fq = vec2(cx * 7.0, cy * 17.0); float fi = smoothstep(0.1, 0.5, sin(fq.x * 3.1416 + sin(fq.y * 2.0)) * sin(fq.y * 1.9 + 1.4 * sin(fq.x * 3.0)) + 0.25);
            gEmit = uLamp * vec3(0.86, 0.95, 1.0) * (3.2 + 3.0 * smoothstep(0.0, 0.5, cy)) * (1.0 - bo * (1.0 - 0.10 * (1.0 - fi)));
            if (bo > 0.5) { c = vec3(0.86, 0.53, 0.17) * mix(0.75, mix(0.28, 1.05, fi), lv); gMetal = 0.9; gRough = 0.32; gBump = fi; gEmit += uLamp * vec3(1.0, 0.72, 0.36) * 0.10 * fi; }
          } else if (k == 14) {
            float us = vUv0.x * 16.0; float sm = 1.0 - smoothstep(0.03, 0.08 + fwidth(us), abs(fract(us) - 0.5));
            c = vec3(0.022, 0.16, 0.07) * (0.85 + 0.25 * grain) * (1.0 - 0.35 * sm); gRough = 0.5; gBump = sm;
          } else if (k == 15) {
            c = vec3(0.42, 0.27, 0.14) * (0.85 + 0.25 * nz(vec2(p.x * 9.0, p.y * 0.6))); gRough = 0.5;
          } else if (k == 16) {
            // the membrane (umbd02, p2-lmp01): 32 petals of fine blue lines crossing near the neck, two rings of blue
            // diamonds where they part, then straight seams out to a double line along the scalloped rim
            float v = vUv0.y, u = vUv0.x * 32.0;
            float sw = v < 0.34 ? sin(v / 0.34 * 3.14159 * 1.0) * 0.5 + v / 0.34 * 0.5 : 0.5 + 0.5 * smoothstep(0.34, 0.62, v);
            float lw = 0.035 + 0.02 * (1.0 - v), fu = fwidth(u);
            float a1 = abs(fract(u + sw) - 0.5), a2 = abs(fract(u - sw) - 0.5);
            float ln = max(1.0 - smoothstep(lw, lw + fu * 1.2, a1), 1.0 - smoothstep(lw, lw + fu * 1.2, a2)) * smoothstep(0.02, 0.06, v);
            ln *= clamp(1.6 - fu * 1.6, 0.0, 1.0);
            vec2 d1 = vec2(abs(fract(u) - 0.5), abs(v - 0.27)), d2 = vec2(abs(fract(u + 0.5) - 0.5), abs(v - 0.47));
            float dia = 1.0 - smoothstep(0.92, 1.0 + fu, d1.x / 0.33 + d1.y / 0.062);
            dia = max(dia, 1.0 - smoothstep(0.9, 1.0 + fu, d2.x / 0.2 + d2.y / 0.032));
            float rim = 1.0 - smoothstep(0.004, 0.006 + fwidth(v), min(abs(v - 0.955), abs(v - 0.985)));
            float arm = 1.0 - smoothstep(0.02, 0.03 + fwidth(vUv0.x * 16.0), abs(fract(vUv0.x * 16.0 + 0.5) - 0.5));
            c = vec3(0.80, 0.775, 0.725) * (0.93 + 0.1 * grain);
            vec3 blue = vec3(0.13, 0.17, 0.26);
            c = mix(c, blue, clamp(ln * 0.55 + rim * 0.6, 0.0, 1.0)); c = mix(c, blue * 1.25, dia * 0.85);
            c = mix(c, c * 0.72, arm * 0.35 * uOpen0); gRough = 0.9;
            // folded: cream lobes with narrow grey-green channels, gilded edges and bands of zigzag (min02, umb02, umb04, night05)
            float lob = abs(fract(vUv0.x * 8.0) - 0.5) * 2.0, y01 = v;
            vec3 cf = mix(vec3(0.33, 0.345, 0.30), vec3(0.60, 0.545, 0.44), smoothstep(0.22, 0.34, lob));
            float zz = abs(fract(vUv0.x * 16.0) - 0.5) * 0.03, gb = 0.0;
            for (int q = 0; q < 2; q++) { float b0 = q == 0 ? 0.42 : 0.80; for (int m = 0; m < 3; m++) gb = max(gb, 1.0 - smoothstep(0.004, 0.007, abs(y01 + zz - b0 - float(m) * 0.018))); }
            gb = max(gb, (1.0 - smoothstep(0.02, 0.05, abs(lob - 0.28))) * 0.6);
            cf = mix(cf, vec3(0.62, 0.42, 0.16), gb); c = mix(cf, c, smoothstep(0.0, 0.6, uOpen0));
            gEmit = uLamp * c * vec3(1.0, 0.95, 0.84) * (0.24 + 0.55 * exp(-v * 4.0));
            // sunlight through the membrane, seen from under it
            gEmit += (1.0 - uNight) * uOpen0 * c * vec3(1.0, 0.95, 0.86) * 0.32;
          } else if (k == 17) {
            c = vec3(0.78, 0.76, 0.72); gRough = 0.4; gMetal = 0.6;
          } else if (k == 18) {
            c = vec3(0.03, 0.30, 0.17) * (0.92 + 0.1 * grain); gRough = 0.55;
          } else if (k == 20) {
            // the hotels round the precinct: pale stone fronts, a window every 2.6 m, storeys 3.4 m; lit at night here and there
            // (aer05, aer08: blocks of cream, sand and brown stone; tall window strips between piers, a two-storey foot of arches,
            // a deep cornice), each building its own tone and rhythm
            float id = vUv0.x, H = vUv0.y, bw = 3.0 + 1.4 * fract(id * 7.0), sh = 3.5, y = vW.y; vec2 q = vec2(p.x / bw, y / sh), f = fract(q), aw = fwidth(q);
            vec3 st = id < 0.45 ? vec3(0.60, 0.50, 0.38) : id < 0.75 ? vec3(0.50, 0.385, 0.28) : id < 0.9 ? vec3(0.33, 0.225, 0.16) : vec3(0.64, 0.58, 0.50); st *= 0.88 + 0.2 * broad;
            float pier = step(0.8, fract(p.x / (bw * 4.0))), k1 = clamp(1.5 - max(aw.x, aw.y) * 1.6, 0.0, 1.0);
            float win = smoothstep(0.2 - aw.x, 0.2 + aw.x, f.x) * (1.0 - smoothstep(0.8 - aw.x, 0.8 + aw.x, f.x)) * smoothstep(0.24 - aw.y, 0.24 + aw.y, f.y) * (1.0 - smoothstep(0.84 - aw.y, 0.84 + aw.y, f.y)) * (1.0 - pier); win = mix(0.33 * (1.0 - pier), win, k1);
            float top = step(H - 3.4, y), low = step(y, 8.5); vec2 g = vec2(fract(p.x / 6.4) - 0.5, y); float ar = step(length(vec2(g.x * 6.4, max(g.y - 5.2, 0.0))), 2.2) * low; win = win * (1.0 - top) * (1.0 - low) + ar * 0.8;
            if (n.y > 0.5) { win = 0.0; st *= 0.9; }
            c = st * (1.0 - 0.18 * step(0.92, f.y) * k1) * (1.0 - 0.12 * pier); c = mix(c, c * 1.12, top); c *= 1.0 - 0.35 * (1.0 - smoothstep(0.0, 0.5 + fwidth(y), abs(y - H + 3.4)));
            c = mix(c, vec3(0.085, 0.10, 0.115) * (0.7 + 0.7 * h21(floor(q) + id * 90.0)), win * 0.9); gRough = 0.8;
            gEmit = uLamp * (win * vec3(1.0, 0.80, 0.55) * (step(0.62, h21(floor(q) + id * 50.0)) * 0.42 + ar * 0.5) + c * vec3(1.0, 0.82, 0.62) * 0.16 * exp(-y / 22.0));
          }
          else if (k >= 40 && k < 49) {
            // one uv cell is a window bay by a storey (tall arches and arcades: v runs 0..1 over their whole height)
            float id = floor(vUv0.x / 64.0 + 0.0005), tn = mod(id, 6.0), u = vUv0.x - id * 64.0, v = vUv0.y; vec2 q = vec2(u, v), f = fract(q), aw = fwidth(q) + 1e-4;
            vec3 st = tn < 0.5 ? vec3(0.50, 0.485, 0.455) : tn < 1.5 ? vec3(0.60, 0.44, 0.255) : tn < 2.5 ? vec3(0.65, 0.555, 0.42) : tn < 3.5 ? vec3(0.50, 0.37, 0.29) : tn < 4.5 ? vec3(0.34, 0.335, 0.33) : vec3(0.58, 0.485, 0.365);
            st *= (0.88 + 0.16 * broad + 0.08 * grain); c = st; float near = clamp(1.5 - max(aw.x, aw.y) * 1.8, 0.0, 1.0), win = 0.0, mean = 0.0, rnd = h21(floor(q) + id * 7.0), arc = 0.0; vec3 gl = vec3(0.055, 0.07, 0.085) * (0.7 + 0.7 * rnd);
            #define SPAN(a, b, x, w) (smoothstep((a) - (w), (a) + (w), x) * (1.0 - smoothstep((b) - (w), (b) + (w), x)))
            float x = abs(f.x - 0.5);
            if (k == 40) { win = (SPAN(0.17, 0.40, f.x, aw.x) + SPAN(0.60, 0.83, f.x, aw.x)) * SPAN(0.20, 0.82, f.y, aw.y); mean = 0.27; c *= 1.0 - 0.42 * SPAN(0.0, 0.05, fract(v * 0.5), aw.y * 0.5) * clamp(1.4 - aw.y * 4.0, 0.0, 1.0); }
            else if (k == 41) { win = SPAN(0.27, 0.73, f.x, aw.x) * SPAN(0.20, 0.76, f.y, aw.y); mean = 0.25; float fr = SPAN(0.20, 0.80, f.x, aw.x) * SPAN(0.13, 0.83, f.y, aw.y); c *= 1.0 + 0.10 * fr * near; }
            else if (k == 42) { win = SPAN(0.07, 0.93, f.x, aw.x) * SPAN(0.10, 0.95, f.y, aw.y); mean = 0.73; gl = vec3(0.075, 0.125, 0.175) * (0.55 + 0.9 * rnd); gRough = 0.3; }
            else if (k == 43) { float t = 0.93 - 0.55 * x * x - 0.10 * x; win = (1.0 - smoothstep(0.33 - aw.x, 0.33 + aw.x, x)) * (1.0 - smoothstep(t - aw.y, t + aw.y, v)) * smoothstep(0.03, 0.05, v); win *= 1.0 - 0.55 * SPAN(0.0, 0.10, fract(v * 6.0), aw.y * 6.0) * near; mean = 0.55; near = clamp(1.5 - aw.x * 1.8, 0.0, 1.0); gl = vec3(0.06, 0.085, 0.11) * (0.7 + 0.6 * h21(vec2(floor(u), floor(v * 6.0)) + id)); c *= 1.0 + 0.08 * (1.0 - smoothstep(0.40, 0.42, x)); rnd = h21(vec2(floor(u), floor(v * 6.0)) + id * 3.0); }
            else if (k == 44) { win = SPAN(0.26, 0.74, f.x, aw.x) * SPAN(0.08, 0.90, f.y, aw.y); mean = 0.40; }
            else if (k == 45) { c = vec3(0.155, 0.085, 0.052) * (0.8 + 0.4 * grain); win = SPAN(0.16, 0.84, f.x, aw.x) * SPAN(0.30, 0.84, f.y, aw.y) * 0.8; mean = 0.3; }
            else if (k == 46 || k == 47) { float hw = k == 46 ? 0.36 : 0.30, sp = k == 46 ? 0.58 : 0.62, rise = k == 46 ? 0.27 : 0.20, e = x / hw, t = sp + rise * sqrt(max(1.0 - e * e, 0.0)); win = (1.0 - smoothstep(hw - aw.x, hw + aw.x, x)) * (1.0 - smoothstep(t - aw.y, t + aw.y, v)); mean = 0.5; near = clamp(1.5 - aw.x * 1.8, 0.0, 1.0); arc = 1.0; gl = vec3(0.045, 0.042, 0.04);
              if (k == 47) { float ring = step(length(vec2(x / 0.44, max(v - sp, 0.0) / 0.32)), 1.0) * (1.0 - win); c *= 1.0 - 0.40 * ring * step(0.5, fract(v > sp ? atan(v - sp, x) * 5.0 : v * 9.0)) * near; } }
            win = mix(mean, win, near); c = mix(c, gl, win * 0.94); if (k != 42) gRough = 0.8;
            gEmit = uLamp * (win * mix(vec3(1.0, 0.68, 0.38), vec3(1.0, 0.86, 0.66), fract(rnd * 17.0)) * (arc > 0.5 ? 0.24 : mix(0.13, step(0.72, rnd) * (0.20 + 0.65 * fract(rnd * 31.0)), near) * 0.30) + c * vec3(1.0, 0.83, 0.64) * 0.17 * exp(-vW.y / 24.0));
          }
          else if (k == 21) {
            // a pierced slab: an eight-pointed star of holes in each square
            vec2 q = vec2(vUv0.x - 0.5, (vUv0.y - 0.5) * 0.9) * 2.0; vec2 b = abs(vec2(q.x + q.y, q.x - q.y)) * 0.7071; vec2 aq = abs(q);
            float r8 = max(max(aq.x, aq.y) * 1.02, max(b.x, b.y)); float ap = atan(q.y, q.x);
            float hole = step(0.2, length(q)) * step(length(q), 0.62) * step(0.32, abs(fract(ap / 6.2832 * 8.0) - 0.5) + 0.12) + step(0.66, r8) * step(aq.x, 0.8) * step(aq.y, 0.8) * step(0.95, aq.x + aq.y);
            hole *= clamp(1.5 - fwidth(vUv0.x) * 9.0, 0.35, 1.0); hole = min(hole, 1.0);
            c = vec3(0.70, 0.60, 0.455) * (0.92 + 0.12 * grain); c = mix(c, vec3(0.13, 0.105, 0.08), hole * 0.85); gBump = hole;
          } else if (k == 22) { c = vec3(0.045, 0.085, 0.075); gRough = 0.5; gMetal = 0.4;
          } else if (k == 23) {
            // the grey carved block: a framed field with three rosettes
            vec2 q = vUv0; float fx = min(q.x, 1.0 - q.x), fy = min(q.y, 1.0 - q.y);
            float fr = (1.0 - smoothstep(0.012, 0.03, abs(fx - 0.09))) + (1.0 - smoothstep(0.02, 0.05, abs(fy - 0.17)));
            vec2 c3 = vec2((fract((q.x - 0.14) / 0.24) - 0.5) * 0.24 * 2.4, q.y - 0.5); float ro = length(c3), pe = abs(fract(atan(c3.y, c3.x) / 6.2832 * 8.0) - 0.5) * 2.0;
            float ros = step(ro, 0.12 + 0.13 * pe) * step(0.14, q.x) * step(q.x, 0.86);
            c = vec3(0.235, 0.265, 0.28) * (0.9 + 0.2 * grain); c *= 1.0 - 0.35 * clamp(fr, 0.0, 1.0); c = mix(c, c * (1.2 + 0.5 * pe * (1.0 - ro * 2.0)), ros); gBump = ros * (1.0 - ro) + fr; gRough = 0.6;
          } else if (k == 24) {
            // a shield hung from the top edge, its rim, the boss in it, fine scrollwork inside and in the corners (night01, day02), in relief
            vec2 q = vec2((vUv0.x - 0.5) * 2.0, vUv0.y); float ax = abs(q.x), y = q.y, sw = 0.60 * sqrt(clamp((y - 0.10) / 0.42, 0.0, 1.0)) * (1.0 + 0.10 * sin(y * 9.0)), ds = sw - ax, ins = step(0.0, ds) * step(y, 0.93);
            float fz = clamp(1.5 - fwidth(vUv0.y) * 40.0, 0.0, 1.0), rim = (1.0 - smoothstep(0.03, 0.055, abs(ds))) * step(0.1, y) * step(y, 0.95) + (1.0 - smoothstep(0.012, 0.025, abs(y - 0.93))) * step(ax, 0.62);
            vec2 w = vec2(ax * 21.0, y * 24.0); float sc = sin(w.x + 1.7 * sin(w.y * 0.8)) * sin(w.y + 1.5 * sin(w.x * 0.9 + 0.6)), sc2 = sin(w.x * 1.6 + 1.3 * sin(w.y * 1.3)) * sin(w.y * 1.5);
            float rel = mix(0.45, smoothstep(-0.05, 0.4, ins > 0.5 ? sc : sc2), fz), br = length(vec2(q.x, (y - 0.62) * 1.25)), boss = 1.0 - smoothstep(0.15, 0.17, br);
            rel = max(max(rel * 0.8, rim), step(0.95, ax) + step(y, 0.04) + step(0.965, y)); rel = mix(rel, 1.0 - 0.35 * smoothstep(0.0, 0.16, br), boss); rel *= 1.0 - 0.7 * (smoothstep(0.17, 0.18, br) - smoothstep(0.20, 0.22, br));
            c = vec3(0.345, 0.26, 0.21) * (0.9 + 0.2 * grain) * (0.42 + 0.68 * clamp(rel, 0.0, 1.0)); gBump = rel; gRough = 0.6;
          } else if (k == 39) { c = vec3(0.27, 0.30, 0.31) * (0.9 + 0.2 * grain); gRough = 0.6;
          } else if (k == 25) { c = vec3(0.045, 0.036, 0.03); gRough = 0.9;
          } else if (k == 26) { c = vec3(0.52, 0.43, 0.32) * (0.9 + 0.15 * grain); gRough = 0.85;
          } else if (k == 28) { c = vec3(0.50, 0.30, 0.10) * (0.9 + 0.2 * grain); gRough = 0.6;
          } else if (k == 29) { c = vec3(0.23, 0.115, 0.05) * (0.8 + 0.4 * grain); gRough = 0.4; gMetal = 0.8;
          } else if (k == 30) { c = vec3(0.30, 0.285, 0.27) * (0.9 + 0.2 * grain); gRough = 0.75;
          } else if (k == 31) {
            float vs = fract(vUv0.x); float dk = step(vs, 0.5); float jt = smoothstep(0.0, 0.04, min(abs(fract(vUv0.x * 2.0) - 0.0), 1.0 - fract(vUv0.x * 2.0)));
            c = mix(vec3(0.68, 0.60, 0.48), vec3(0.24, 0.235, 0.235), dk) * (0.88 + 0.2 * grain) * mix(0.75, 1.0, jt); gRough = 0.6;
          } else if (k == 32) {
            // triangles of holes pointing up, row over row (day02)
            vec2 q = vec2(vUv0.x / 0.34, vUv0.y / 0.33); q.x += mod(floor(q.y), 2.0) * 0.5; vec2 f = vec2(abs(fract(q.x) - 0.5), fract(q.y));
            float aw = fwidth(q.y); float hole = smoothstep(0.0, 0.04 + aw, 0.42 * (1.0 - f.y) - f.x + 0.02) * step(0.1, f.y) * step(f.y, 0.86);
            hole = mix(0.3, hole, clamp(1.5 - aw * 1.8, 0.0, 1.0));
            c = vec3(0.70, 0.60, 0.455) * (0.93 + 0.1 * grain); c = mix(c, vec3(0.085, 0.066, 0.05), hole); gRough = 0.8; gBump = hole * 0.6;
            gEmit = hole * uLamp * vec3(1.0, 0.72, 0.42) * 0.10;
          } else if (k == 33) {
            vec4 a = ashlar(p, 1.2, 1.2, 0.03); c = vec3(0.60, 0.57, 0.52) * (0.92 + 0.1 * a.x) * (0.85 + 0.25 * broad) * mix(0.75, 1.0, a.y); gRough = 0.7;
          } else if (k == 34 || k == 35) {
            float sc = sin(p.x * 7.0 + sin(p.y * 9.0) * 1.8) * sin(p.y * 11.0 + sin(p.x * 5.0) * 1.5), aw = fwidth(p.x) * 7.0;
            float g1 = (1.0 - smoothstep(0.10, 0.22 + aw, abs(sc))) * clamp(1.2 - aw * 0.6, 0.0, 1.0);
            c = mix(k == 34 ? vec3(0.035, 0.17, 0.075) : vec3(0.19, 0.035, 0.028), vec3(0.62, 0.45, 0.16), g1 * 0.55); gRough = 0.28;
          }
          else if (k == 36) { c = vec3(0.40, 0.34, 0.27) * (0.8 + 0.35 * broad); vec2 st = abs(fract(vW.xz / vec2(90.0, 70.0) + 0.13 * broad) - 0.5); c = mix(c, vec3(0.20, 0.195, 0.19), step(0.42, max(st.x, st.y)) * 0.8 * step(1.0, max(abs(vW.x - 150.0) / 750.0, abs(vW.z + 120.0) / 600.0))); gRough = 0.95; gEmit = uLamp * c * vec3(1.0, 0.72, 0.42) * 0.28; }
          else if (k == 49) { c = mix(vec3(0.47, 0.335, 0.215), vec3(0.36, 0.27, 0.19), smoothstep(0.35, 0.7, texture2D(tNoise, vW.xz * 0.017).r)) * (0.82 + 0.3 * grain) * (0.88 + 0.22 * broad); gRough = 0.97; }
          else if (k == 50) { vec4 a = ashlar(vW.xz, 0.6, 0.6, 0.02); vec2 b = abs(fract(vW.xz / 7.2) - 0.5) * 7.2; c = vec3(0.235, 0.245, 0.245) * (0.9 + 0.14 * a.x) * (0.88 + 0.2 * broad) * mix(0.8, 1.0, a.y); c *= 1.0 - 0.22 * smoothstep(3.32, 3.36, max(b.x, b.y)); gRough = 0.75; }
          else if (k == 51) { vec2 q = abs(n.y) > 0.6 ? vW.xz : vec2(vW.x + vW.z, vW.y); vec4 a = ashlar(q, 2.4, 1.2, 0.012); c = vec3(0.50, 0.475, 0.425) * (0.86 + 0.12 * a.x) * (0.78 + 0.34 * broad) * mix(0.9, 1.0, a.y); gRough = 0.92; }
          else if (k > 51) {
            if (k == 52) { vec4 a = ashlar(p, 0.9, 1.2, 0.012); c = vec3(0.66, 0.645, 0.60) * (0.93 + 0.08 * a.x) * (0.94 + 0.08 * grain) * mix(0.80, 1.0, a.y); gRough = 0.42; }
            else if (k == 53) { c = vec3(0.44, 0.43, 0.40) * (0.9 + 0.16 * grain); gRough = 0.55; }
            else if (k == 54) { c = vec3(0.17, 0.175, 0.18) * (0.75 + 0.25 * step(0.35, fract((abs(n.y) > 0.5 ? vW.x + vW.z : vW.y) * 9.0))); gRough = 0.4; gMetal = 0.6; }
            else if (k == 55) { c = vec3(0.72, 0.71, 0.68); gEmit = uLamp * vec3(1.0, 0.90, 0.72) * 2.2; }
            else if (k == 56 || k == 57) { // half-round tiles in rows down the slope, each a little its own
            bool ax = abs(n.x) > abs(n.z); float a = ax ? vW.z : vW.x, d = ax ? vW.x : vW.z, u = a / 0.30, v = d / 0.42, aw = clamp(1.4 - fwidth(u) * 1.6, 0.0, 1.0), rib = mix(0.6, abs(sin(u * 3.14159)), aw), id = h21(floor(vec2(u, v)));
            c = (k == 56 ? vec3(0.13, 0.21, 0.165) : vec3(0.385, 0.118, 0.082)) * (0.80 + 0.30 * mix(0.5, id, aw)) * (0.55 + 0.5 * rib) * (0.9 + 0.2 * broad) * mix(1.0, 0.8, step(0.86, fract(v)) * aw); gBump = (1.0 - rib) * aw * 0.7; gRough = k == 56 ? 0.45 : 0.8; }
            else if (k == 58) { c = vec3(0.455, 0.262, 0.198) * (0.88 + 0.14 * grain) * (0.86 + 0.24 * broad); gRough = 0.9; }
            else if (k == 59) { vec4 a = ashlar(p, 0.34, 0.62, 0.022); c = mix(vec3(0.24, 0.23, 0.215), vec3(0.085, 0.083, 0.085) * (0.7 + 0.8 * a.x) * (0.85 + 0.3 * grain), mix(0.85, a.y, clamp(1.4 - fwidth(p.y) * 6.0, 0.0, 1.0))); gBump = 1.0 - a.y; gRough = 0.88; }
            else if (k == 62 || k == 63) { vec4 a = k == 62 ? ashlar(p, 0.34, 0.86, 0.022) : ashlar(p, 0.42, 0.62, 0.012); float jw = clamp(1.4 - fwidth(p.y) * 6.0, 0.0, 1.0);
              c = k == 62 ? vec3(0.50, 0.375, 0.25) * (0.90 + 0.14 * a.x) : mix(vec3(0.52, 0.36, 0.22), mix(vec3(0.40, 0.24, 0.15), vec3(0.58, 0.46, 0.32), fract(a.x * 7.0)), 0.75); c *= (0.86 + 0.26 * grain) * mix(0.55, 1.0, mix(0.9, a.y, jw)); gBump = (1.0 - a.y) * jw; gRough = 0.85; }
            else if (k == 64) { vec2 q = vec2(p.x + p.y, p.x - p.y) / 0.62, f = abs(fract(q) - 0.5); float aw = fwidth(q.x) + 0.01, m = max(f.x, f.y), bar = smoothstep(0.38 - aw, 0.40, m), dia = 1.0 - smoothstep(0.13, 0.15 + aw, f.x + f.y); float rel = max(bar, dia); c = vec3(0.66, 0.56, 0.42) * mix(0.55, 1.05, mix(0.55, rel, clamp(1.5 - aw * 2.5, 0.0, 1.0))); gBump = rel; gRough = 0.8; }
            else if (k == 65) { vec2 q = p * 3.4; float s1 = sin(q.x + 1.6 * sin(q.y * 0.9)) * sin(q.y + 1.5 * sin(q.x * 1.1)), aw = fwidth(q.x), rel = smoothstep(-0.1, 0.35, s1); c = vec3(0.65, 0.55, 0.42) * mix(0.62, 1.05, mix(0.6, rel, clamp(1.4 - aw, 0.0, 1.0))) * (0.92 + 0.12 * grain); gBump = rel; gRough = 0.82; }
            else if (k == 66) { vec2 q = p / 0.46, f = abs(fract(q) - 0.5); float aw = fwidth(q.x) + fwidth(q.y), rib = smoothstep(0.40 - aw, 0.43, max(f.x, f.y)), fl = smoothstep(0.1, 0.5, sin(q.x * 25.0) * sin(q.y * 25.0)) * clamp(1.2 - aw * 5.0, 0.0, 1.0); c = mix(mix(vec3(0.045, 0.095, 0.17), vec3(0.42, 0.47, 0.50), fl * 0.6 + 0.08), vec3(0.62, 0.60, 0.54), mix(0.3, rib, clamp(1.4 - aw * 2.0, 0.0, 1.0))); gRough = 0.35; }
            else if (k == 60) { c = vec3(0.125, 0.125, 0.128) * (0.86 + 0.2 * grain) * (0.85 + 0.25 * broad); float aw = fwidth(vUv0.y) * 1.2, e = min(abs(vUv0.y - 0.06), abs(vUv0.y - 0.94)); c = mix(c, vec3(0.46), step(0.5, vUv0.x) * (1.0 - smoothstep(0.004, 0.006 + aw, e)) * 0.6); c = mix(c, vec3(0.46), step(0.5, vUv0.x) * (1.0 - smoothstep(0.004, 0.006 + aw, abs(vUv0.y - 0.5))) * step(fract(vUv0.x / 9.0), 0.4) * 0.6); gRough = 0.92; }
            else if (k == 61) { // dark setts with circles of pale stone in every square, joined by short bars (uv in squares: v across the way)
            vec4 a = ashlar(vW.xz, 0.3, 0.3, 0.012); vec2 q = fract(vUv0) - 0.5; float aw = fwidth(vUv0.x) + fwidth(vUv0.y), r = abs(length(q) - 0.40), b = min(abs(q.x), abs(q.y)), l = max(1.0 - smoothstep(0.035, 0.045 + aw, r), (1.0 - smoothstep(0.02, 0.03 + aw, b)) * step(0.40, length(q)));
            c = mix(vec3(0.165, 0.172, 0.172) * (0.86 + 0.2 * a.x), vec3(0.50, 0.485, 0.44), l * 0.8) * (0.88 + 0.2 * broad) * mix(0.86, 1.0, a.y); gRough = 0.8; }
          }
          else if (k == 37) { c = vec3(0.285, 0.092, 0.058) * (0.86 + 0.2 * broad) * (0.94 + 0.1 * grain); gRough = 0.85; }
          else if (k == 38) {
            // a field of small flowers with a medallion, a dark figured border between two light lines (p2-sah04)
            vec2 q = (vUv0 - 0.5) * vec2(5.7, 3.7), e = vec2(2.85, 1.85) - abs(q); float b = min(e.x, e.y), aw = max(fwidth(b), length(fwidth(q)) * 0.6) + 0.004, red = step(-30.0, vW.x) * step(vW.x, 30.0) * step(vW.z, -60.0), far = clamp(1.5 - aw * 18.0, 0.0, 1.0);
            vec3 f0 = mix(vec3(0.155, 0.12, 0.075), vec3(0.27, 0.022, 0.026), red), f1 = mix(vec3(0.33, 0.27, 0.18), vec3(0.40, 0.20, 0.12), red), nv = mix(vec3(0.030, 0.038, 0.062), vec3(0.075, 0.012, 0.024), red);
            vec2 w = q * 13.0; float fl = sin(w.x + 1.6 * sin(w.y * 1.3)) * sin(w.y + 1.6 * sin(w.x * 1.1)), fig = 0.75 * smoothstep(0.5, 0.75, fl) - 0.45 * smoothstep(0.5, 0.8, -fl);
            c = mix(f0, f1, max(fig, 0.0) * 0.8 * far + 0.10 * (1.0 - far)); c = mix(c, nv, max(-fig, 0.0) * 0.9 * far);
            float md = length(q * vec2(0.72, 1.0)) + 0.07 * sin(atan(q.y, q.x) * 8.0); c = mix(c, nv * 1.5, (smoothstep(0.62, 0.6, md) - smoothstep(0.52, 0.5, md)) * 0.9); c = mix(c, mix(f1, nv, 0.25 + 0.5 * step(0.0, sin(md * 40.0))), smoothstep(0.42, 0.4, md) * 0.6 * far);
            float bd = 1.0 - smoothstep(0.46, 0.46 + aw, b); vec2 t = q * 15.0; vec3 bc = mix(nv, f1, smoothstep(0.2, 0.5, sin(t.x + 1.4 * sin(t.y)) * sin(t.y + 1.4 * sin(t.x))) * 0.75 * far + 0.14 * (1.0 - far)); c = mix(c, bc, bd);
            c = mix(c, f1 * 1.15, (1.0 - smoothstep(0.022, 0.022 + aw, abs(b - 0.46)) + 1.0 - smoothstep(0.018, 0.018 + aw, abs(b - 0.12))) * 0.8); c = mix(c, nv, 1.0 - smoothstep(0.05, 0.05 + aw, b));
            c *= 0.9 + 0.2 * grain; gRough = 0.97;
          }
          c *= foot;
          diffuseColor.rgb = c;
          // night (night01, night04, night06, night08): the court's lamps wash the front softly from in front, brightest at
          // man height and dimming up; the domes are faint; the minarets carry their own floodlights on each balcony (Lf)
          float wash = 0.0; vec3 wc = vec3(1.0, 0.96, 0.89);
          if (k == 0 || k == 7 || k == 8 || k == 12 || k == 15 || k == 21 || k == 26 || k == 31 || k == 32) wash = 0.46 + 0.66 * exp(-max(vW.y - 2.0, 0.0) / 6.0);
          if (k == 1) { wash = 0.52 + 0.42 * exp(-max(vW.y - 7.0, 0.0) / 6.0); wc = vec3(0.94, 1.0, 1.0); }
          if (k == 9 || k == 23 || k == 24 || k == 39) wash = 0.16;
          if (k == 4) wash = 0.36; if (k == 33 || k == 50) wash = 0.22;
          if (k > 51) wash = k == 52 ? 0.40 + 0.25 * exp(-max(vW.y - 2.0, 0.0) / 4.0) : k == 58 ? 0.18 + 0.30 * exp(-max(vW.y - 1.0, 0.0) / 4.0) : k < 55 ? 0.34 : k == 55 ? 0.0 : k == 61 ? 0.22 : k > 61 ? 0.34 + 0.45 * exp(-max(vW.y - 2.0, 0.0) / 7.0) : 0.16;
          if (k == 34 || k == 35) wash = 0.6;
          if (k == 37) wash = 0.5; if (k == 38) wash = 0.42;
          if (k == 3 || k == 27) { wash = 0.42 * (0.6 + 0.4 * clamp(-n.x * 0.5 + n.z * 0.6 + 0.3, 0.0, 1.0)); wc = vec3(0.92, 1.10, 0.86); }
          if (k == 5) wash = 0.34;
          if (k == 14) wash = 0.18;
          if (k == 17 || k == 18) wash = 0.4;
          if (Lf > 0.015 && k != 14) {
            float up = 0.72 + 0.28 * clamp(1.0 - n.y, 0.0, 1.0) - 0.35 * max(n.y, 0.0);
            wash = Lf * Lf * 3.1 * up; wc = mix(vec3(1.0, 0.86, 0.68), vec3(1.0, 0.70, 0.38), smoothstep(0.25, 0.75, Lf));
            if (k == 25) wash = 0.0;
          }
          // the lamps stand in front and a little above: faces turned away, soffits and ledges fall off, so relief reads
          if (Lf < 0.015) { vec3 ld = normalize(vec3(clamp((3.8 - vW.x) * 0.012, -0.5, 0.5), 0.35, 1.0));
            wash *= mix(0.62 + 0.4 * abs(n.z * 0.6 + n.x * 0.5) + 0.1 * n.y, 0.35 + 0.8 * max(dot(n, ld), 0.0), smoothstep(-40.0, -14.0, vW.z) * step(abs(n.x), 0.7)); }
          gEmit += uLamp * c * wc * wash;
        }`)
      .replace('#include <opaque_fragment>', `      { // by day a shadow also takes part of the sky's fill and the reflections: how much of the sun arrives, against all of it
        float full = 0.0;
        #if NUM_DIR_LIGHTS > 0
          for (int i = 0; i < NUM_DIR_LIGHTS; i++) full += directionalLights[i].color.g * max(dot(normal, directionalLights[i].direction), 0.0);
        #endif
        full *= 0.31831 * diffuseColor.g; float lit = clamp(reflectedLight.directDiffuse.g / max(full, 1e-4), 0.0, 1.0);
        outgoingLight *= mix(1.0, mix(0.62, 1.0, lit), smoothstep(0.004, 0.03, full) * (1.0 - uNight) * step(0.5, abs(vK - 16.0))); }
      #include <opaque_fragment>`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = gRough;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = gMetal;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { // joints and seams cut in: tilt the normal a little by the bump's gradient
          float b = gBump; vec2 g = clamp(vec2(dFdx(b), dFdy(b)), -0.6, 0.6);
          normal = normalize(normal + vec3(g * 0.7, 0.0));
        }`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += gEmit;');
  };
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

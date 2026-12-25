// The light and the stone of the Hadish and the palaces D, G and H (part 6). The stone is the Tachara's shader as the Hall of a Hundred Columns
// uses it (tachara-stone.js, hundred-stone.js); what changes is where it stands: this module hands each material its own place, its own sun shadow
// (the site's shadow box ends far to the north; a depth picture of these palaces drawn from the sun once, and again when the sun or moon changes),
// its own ten lamps and the sky under its own roofs.
import { toSite } from './frame.js';
import { taStone, TONE, taLight } from './tachara-stone.js';
import { gateGroundMaterial } from './gate-ground.js';
import { taGround } from './tachara-ground.js';
import { HALL } from './hundred-stone.js';
import { HC, yF as yH } from './hundred-plan.js';
import { COLS, G, HD, yF, FRAMES, KIND } from './hadish-plan.js';
import { cubeGLSL, setDoors, fromFrames } from './door-light.js';
import { cubeUniforms } from './hall-cube.js';
const ROOM = { u: HD.h, v: HD.hv, h: 8.6, step: G, r: 0.52, cols: COLS.filter((c) => c[2] === 'hall').map(([u, v]) => [u, v]) }, DOORS = cubeGLSL({ ...ROOM, gain: 2.2, share: 0.32 }),
  CUBE = cubeUniforms({ ...ROOM, r: 0.35 }, fromFrames(FRAMES, KIND, /^(nE|nW|south|wn-?\d|ws-?\d)$/).map((o) => [...o, o[2] < 0 ? 0.6 : 1]));   // (the north ones look into the portico)
import { sunPicture, sunUniforms } from './sun-picture.js';

export const NLD = 10;                      // lamps (the shared shader loops over as many)
const SIZE = 4096, HALF = 88, FAR = 420;    // the map's size and depth are the shared shader's own (its bias rests on them)
export const hdU = sunUniforms(NLD, [1.0, 0.56, 0.25]);
const PIC = sunPicture({ u: hdU, size: SIZE, half: HALF, far: FAR, centre: () => toSite(HD.cx - 1, 3, HD.cz - 27),
  field: { box: [HD.cx - 30, HD.cx + 30, yF - 1, yF + 11, HD.cz - 30, HD.cz + 20.4], floor: yF, roof: yF + 8.7, h: 0.6 } });
export const casts = PIC.casts, hook = PIC.hook;

// the sky a point sees under the roofs as built: the hall by the windows of its four walls and its doors, the portico by its open front, the rest dim (the eye used
// to the room, not absolute light)
const f = (x) => Number(x).toFixed(3), SKY = `
      float au = abs(p.x), h = p.y;
      if (au < 13.4 && abs(p.z) < 13.45 && h < 8.6) return (0.62 + 0.52 * smoothstep(-3.0, 13.0, p.z) * smoothstep(8.0, 2.0, h) + 0.16 * smoothstep(0.0, -13.0, p.z)) * (0.78 + 0.22 * smoothstep(0.0, 1.8, min(13.4 - au, 13.45 - abs(p.z))));
      if (au < 14.0 && p.z < -15.4 && p.z > -25.2 && h < 8.6) return mix(1.05, 0.82, smoothstep(-24.0, -16.0, p.z));
      if (au < 28.0 && p.z > -27.4 && p.z < 15.5 && h < 8.6) return 0.6;`;
// a material already carrying the shared light (HALL.adopt) moved to this place
function here(m) {
  const prev = m.onBeforeCompile, ck = m.customProgramCacheKey, swap = (s, a, b) => { if (!s.includes(a)) throw new Error('hadish-stone: the shared light has changed its shape'); return s.replace(a, b); };
  m.onBeforeCompile = (sh, r) => {
    prev(sh, r); Object.assign(sh.uniforms, hdU, CUBE); let s = sh.fragmentShader;
    s = swap(s, `- ${f(HC.cx)}, P.y - ${f(yH)},`, `- ${f(HD.cx)}, P.y - ${f(yF)},`); s = swap(s, `- ${f(HC.cz)});`, `- ${f(HD.cz)});`);
    const a = s.indexOf('vec3 p = taLoc(P);'), b = s.indexOf('#endif', a); if (a < 0 || b < 0) throw new Error('hadish-stone: the shared sky has changed its shape');
    s = s.slice(0, a) + 'vec3 p = taLoc(P);' + SKY + '\n    ' + s.slice(b); s = setDoors(s, DOORS);
    // the Hadish's stone as the photographs show it: over the buff a blue-grey skin that stays in long upright patches, dark runs of rain, rust-warm where it has flaked
    if (s.includes('wear = 0.0;')) s = s.replace('vec2 rl = vec2(0.0);', `
      #ifndef FRESH
        { float up = 1.0 - smoothstep(0.55, 0.85, abs(Ng.y)), dk = 1.0; vec4 s1 = TN(gp * vec2(0.19, 0.045) + 0.41, 0.19), s2 = TN(gp * vec2(0.62, 0.05) + 0.13, 0.62), s3 = TN(gp * 0.37 + 0.77, 0.37);
          #ifdef RELIEF
            dk = 0.5;
          #endif
          float skin = smoothstep(0.36, 0.68, s1.r * 0.5 + s3.g * 0.5) * (1.0 - 0.6 * rg); c = mix(c, vec3(dot(c, vec3(0.34, 0.4, 0.26))) * vec3(0.97, 0.985, 0.99), skin * 0.7);
          c *= 1.0 - up * dk * 0.2 * smoothstep(0.58, 0.82, s2.r * 0.7 + s1.b * 0.3); c = mix(c, c * vec3(1.08, 0.97, 0.82), smoothstep(0.5, 0.75, s3.r * 0.6 + s1.a * 0.4) * 0.5);
          /*hadish*/
          // what lies flat is swept and bleached: pale grey, cracked
          float fl = smoothstep(0.9, 0.97, Ng.y); vec4 k1 = TN(gp * 0.23 + 0.3, 0.23), k2 = TN(gp * 1.3 + 0.1, 1.3); float cr = (1.0 - smoothstep(0.0, 0.012 + gF * 0.4, abs(k1.r + 0.12 * k2.g - 0.56))) * smoothstep(0.35, 0.55, k1.b);
          c = mix(c, mix(vec3(dot(c, vec3(0.333))), c, 0.45) * 1.22 * (0.95 + 0.1 * k2.r) * (1.0 - 0.45 * cr * (1.0 - smoothstep(0.02, 0.08, gF))), fl); }
      #endif
      vec2 rl = vec2(0.0);`);
    if (s.includes('(s3.b * 1.8 + s4.b * 0.85)')) s = s.replace('(s3.b * 1.8 + s4.b * 0.85)', '(s3.b * 1.1 + s4.b * 0.8)');   // its pick-dressed sides weathered smoother than the Tachara's
    // the fronts are read from across a court: the hollows round the figures darker than the shared stone has them
    s = s.replace('c *= 1.0 - clamp((hb - h0.r) * ', 'c *= 1.0 - 0.34 * smoothstep(0.002, 0.03, textureLod(rTex, vUv, 3.0).r - h0.r) - clamp((hb - h0.r) * ');
    sh.fragmentShader = s;
  };
  m.customProgramCacheKey = () => ck.call(m) + '-hd'; return m;
}
export const stone = (o = {}) => { const m = here(HALL.adopt(taStone({ tone: TONE.hadish, ...o }))); m.color.setRGB(...(o.fresh ? [2.6, 2.4, 2.1] : o.tint || [1.1, 1.05, 0.98])); if (o.fresh) m.userData.fresh = 1; return m; };
export const ground = (mode, p) => here(HALL.adopt(taLight(gateGroundMaterial(mode, p), { roof: true })));
export const lit = (m, o) => here(HALL.adopt(taLight(m, o)));
// the gravel and grass of the Tachara's court; it lies under the stones here, so it is not pulled toward the eye
export const soil = () => { const m = here(HALL.adopt(taGround('floor'))); m.polygonOffset = false; return m; };

export const meta = {
  id: 'persepolis-site/hadish-stone', name: { fa: 'سنگ هدیش', en: 'The Hadish\'s stone' }, kind: 'material', place: 'persepolis-site', made: 'code',
  sources: ['src/scenes/persepolis-site/PLAN.md#part-6-the-hadish-and-the-palaces-d-g-h'],
};
export function build(ctx = {}) { return stone({ fresh: ctx.era === 'complete' }); }

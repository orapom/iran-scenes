// The light and the rock of the tombs on the mountain (part 9). The stone is the Tachara's shader as the other palaces use it (tachara-stone.js, handed on by hundred-stone.js); this module moves it to each
// tomb: the tomb's own frame, its own sun shadow (a depth picture of its cut, facade and slope drawn from the sun once, and again when the sun or moon changes), its own ten lamps, the sky that reaches
// into the portico and the chambers. And it gives it the mountain's looks. Today: tomb-rock.js. As built: the creamy white of the rock when newly cut (the survey), thin colour on the carvings (traces on the ledge and capitals
// of the oldest of these tombs, 6 km north; which figure had which colour is not known).
import { setDoors, NO_DOORS } from './door-light.js';
import { TURN, toSite } from './frame.js';
import { taStone, taLight } from './tachara-stone.js';
import { gateGroundMaterial } from './gate-ground.js';
import { HALL } from './hundred-stone.js';
import { HC, yF as yH } from './hundred-plan.js';
import { CRYPT, TOMB, fromTomb } from './tomb-plan.js';
import { rockLook } from './tomb-rock.js';
import { phone } from './sheet-size.js';
import { sunPicture, sunUniforms } from './sun-picture.js';

export const NLT = 10;                      // lamps (the shared shader loops over as many)
const SIZE = 2048, FAR = 420;               // the depth range is the shared shader's own (its bias rests on it)
const f = (x) => Number(x).toFixed(4), f3 = (x) => Number(x).toFixed(3), swap = (s, a, b) => { if (!s.includes(a)) throw new Error('tomb-stone: the shared light has changed its shape: ' + a.slice(0, 40)); return s.replace(a, b); };

// the lamps and fires cast no shadow of their own: what stands between them and the front is worked out here. The fillet's ledge keeps the light from below off the foot of the carved register; each column
// throws its shade on the wall behind it
const SHADE = /* glsl */`
  float tbShade(vec3 p, vec3 q) { float s = 1.0;
    if (p.y > 7.7 && q.y < 7.7 && q.z > 1.5) { float t = (1.395 - p.z) / (q.z - p.z); s = mix(0.22, 1.0, smoothstep(7.4, 8.5, mix(p.y, q.y, t))); }
    if (p.y < 6.2 && p.z < 0.6 && q.z > 0.6) for (int i = 0; i < 4; i++) { vec2 c = vec2(-5.1 + 3.4 * float(i), 0.03) - p.xz, e = q.xz - p.xz; if (dot(c, c) < 0.12) continue; float h = clamp(dot(c, e) / dot(e, e), 0.0, 1.0), w = 0.23 + 0.12 * smoothstep(0.7, 0.35, mix(p.y, q.y, h)); s *= smoothstep(w - 0.1, w + 0.07, length(c - e * h)); }
    return s; }`;
// what reaches a point (tomb frame p: u, y, w): in the portico a little less than under the open sky; in the chambers what comes in by the door, dying away (the eye used to the dark, not absolute light)
const SKY = (id) => `
      if (p.z < -0.05 && p.y < 4.2 && abs(p.x) < 8.6 && p.z > -9.0) { float dd = length(vec3(p.x * 0.8, (p.y - 0.8) * 0.7, p.z + 0.7)); return 0.2 + 0.72 * exp(-dd * ${id === 'N' ? '0.36' : '0.3'}); }
      if (p.y > -0.2 && p.y < 7.8 && p.z < 1.45 && abs(p.x) < 8.7) return 0.84 + 0.13 * smoothstep(0.0, 1.4, p.z) * smoothstep(6.5, 3.0, p.y);
      if (p.y >= 7.7 && p.y < 16.4 && p.z < 2.3 && abs(p.x) < 5.6) return 0.92 + 0.07 * smoothstep(0.3, 2.3, p.z);`;
// the height of the rock's top edge over a point of the cut (tomb-land.js, OVER), where the rain's runs start
const EDGE = { N: '(17.3 - 0.55 * min(max(tq.z, 2.35), 35.0) + tq.x * 0.045 + 1.05 * step(abs(tq.x), 5.9) * step(tq.z, 3.0))', S: '(17.0 - 0.45 * min(max(tq.z, 2.35), 18.0) - 0.62 * max(0.0, tq.z - 18.0) - 0.03 * tq.x + 1.05 * step(abs(tq.x), 5.9) * step(tq.z, 3.0))', U: '16.4' };
// the daylight in the chambers and the portico (light-field.js): what comes in by the one low doorway
const cave = (id) => { const Q = [...CRYPT[id].front, ...CRYPT[id].back, ...CRYPT[id].vaults.flatMap((v) => v.back)], u = Q.map((q) => q[0]), w0 = Math.min(...Q.map((q) => q[1])) - 0.5, c = [Math.min(...u) - 0.5, Math.max(...u) + 0.5].flatMap((x) => [w0, 2.4].map((w) => fromTomb(id, x, 0, w))), y = TOMB[id].y0 + CRYPT[id].floor;
  return { box: [Math.min(...c.map((q) => q[0])), Math.max(...c.map((q) => q[0])), y - 0.7, y + 5.95, Math.min(...c.map((q) => q[2])), Math.max(...c.map((q) => q[2]))], floor: y, roof: y + 4.2, h: 0.35, eye: 0.36 }; };
function place(id, { half = 38, look = [0, 3, 14] } = {}) {
  const T = TOMB[id], u = sunUniforms(NLT, [1.0, 0.6, 0.3]), a = TURN + T.turn, c0 = toSite(T.cx, T.y0, T.cz), C = Math.cos(a), S = Math.sin(a);
  const PIC = sunPicture({ u, size: SIZE, half, far: FAR, centre: () => toSite(...fromTomb(id, ...look)), field: id === 'U' ? null : cave(id) });
  // a material already carrying the shared light (HALL.adopt) moved to this tomb
  const here = (m, tag = '') => {
    const prev = m.onBeforeCompile, ck = m.customProgramCacheKey; m.defines = { ...(m.defines || {}), TA_ROOF: 1 };
    m.onBeforeCompile = (sh, r) => {
      prev(sh, r); Object.assign(sh.uniforms, u); let s = sh.fragmentShader;
      s = swap(s, `return vec3(P.x * ${Math.cos(TURN).toFixed(6)} - P.z * ${Math.sin(TURN).toFixed(6)} - ${f3(HC.cx)}, P.y - ${f3(yH)}, P.x * ${Math.sin(TURN).toFixed(6)} + P.z * ${Math.cos(TURN).toFixed(6)} - ${f3(HC.cz)});`,
        `vec3 D = P - vec3(${f(c0.x)}, ${f(c0.y)}, ${f(c0.z)}); return vec3(D.x * ${C.toFixed(6)} - D.z * ${S.toFixed(6)}, D.y, D.x * ${S.toFixed(6)} + D.z * ${C.toFixed(6)});`);
      s = swap(s, 'P + N * 0.056', `P + N * ${phone ? (half / 4096 * 3.4).toFixed(4) : f3(half / SIZE * 3.4)}`); if (!phone) { s = swap(s, 't = 0.0002441;', `t = ${(1 / SIZE).toFixed(7)};`); s = swap(s, 'q.xy * 4096.0', `q.xy * ${SIZE.toFixed(1)}`); }   // (a phone's shader asks the picture for its size)
      s = swap(s, '(r2 * 0.03 + 1.0)', '(r2 * 0.35 + 1.0)');   // the floodlights die away faster than the palaces' (night photographs)
      // the field holds in the chambers alone (the portico keeps its open sky: the mountain's own mesh hangs over it); and what comes through the low door never strikes higher than its lintel
      if (id !== 'U') { s = swap(s, 'float k = fl.z * (1.0 - clamp(taNight, 0.0, 1.0));', 'vec3 pc9 = taLoc(vWp); float k = fl.z * (1.0 - smoothstep(-0.95, -0.62, pc9.z)) * (1.0 - clamp(taNight, 0.0, 1.0));'); s = swap(s, 'if (dot(taN, taSun) < 0.0) { reflectedLight.directDiffuse *= 1.0 - k;', 'if (dot(taN, taSun) < 0.0 || pc9.y > 1.75) { reflectedLight.directDiffuse *= 1.0 - k;'); }
      if (id !== 'U') { s = swap(s, 'vec3 taLamps(vec3 P, vec3 N) {', SHADE + '\n  vec3 taLamps(vec3 P, vec3 N) { vec3 p0 = taLoc(P);'); s = swap(s, 'float nl = max(dot(N, l), 0.0);', 'float nl = max(dot(N, l), 0.0); if (nl > 0.0 && p0.z < 1.4 && p0.z > -0.6) nl *= tbShade(p0, taLoc(L.xyz));'); }
      const i = s.indexOf('vec3 p = taLoc(P);'), j = s.indexOf('#endif', i); if (i < 0 || j < 0) throw new Error('tomb-stone: the shared sky has changed its shape');
      sh.fragmentShader = setDoors(s.slice(0, i) + 'vec3 p = taLoc(P);' + SKY(id) + '\n    ' + s.slice(j), NO_DOORS);
    };
    m.customProgramCacheKey = () => ck.call(m) + '-tb' + id + tag; return m;
  };
  // the rock's own looks, over what the shared shader has worked out: today's from tomb-rock.js, as built the clean creamy stone
  const rock = (m, { fresh, relief, tag, look }) => {
    const prev = m.onBeforeCompile, ck = m.customProgramCacheKey;
    m.onBeforeCompile = (sh, r) => { prev(sh, r); sh.fragmentShader = fresh ? swap(sh.fragmentShader.replace('sk(3.0, gp, 0.74, gF).b), rg)', 'sk(1.0, gp, 0.61, gF).b), rg)').replace('c += 0.006 *', 'c += 0.0 *').replace('c += 0.022 *', 'c += 0.0 *'), 'diffuseColor.rgb *= c;', FRESH + (relief ? PAINT : '') + '\n diffuseColor.rgb *= c;') : rockLook(sh.fragmentShader, look.kind, { ...look, edge: EDGE[id], axes: `vec3 Lx = vec3(${C.toFixed(6)}, 0.0, ${(-S).toFixed(6)}), Lz = vec3(${S.toFixed(6)}, 0.0, ${C.toFixed(6)})` });
      // bare rock is no mirror
      sh.fragmentShader = sh.fragmentShader.replace('float fr = 0.02 + 0.28 *', 'float fr = 0.008 + 0.06 *'); };
    m.customProgramCacheKey = () => ck.call(m) + '-rk' + tag; return m;
  };
  return {
    u, id,
    // look: which of tomb-rock.js' faces (front, cut, quarry, crypt), or an object with its numbers changed
    stone: (o = {}) => { const m = here(HALL.adopt(taStone(o)), 's'), look = typeof o.look === 'object' ? o.look : { kind: o.look || 'front', ...(o.relief ? { runs: 0.8, veins: 0.3 } : {}), crust: id === 'N' ? 1 : 0.25, crusted: id === 'U' ? 0.35 : id === 'S' ? 0.8 : 1, band: id === 'N' ? 0.85 : 0, worn: id === 'S' ? 0.85 : id === 'U' ? 0.4 : 0.1, ...(id === 'S' && !o.relief ? { veins: 0.16 } : {}) }; if (o.fresh) { m.color.setRGB(3.7, 3.25, 2.62); m.userData.fresh = 1; } else m.color.setRGB(...(o.tint || (look.kind === 'front' || look.kind === 'crypt' ? [0.94, 1, 1.2] : [0.97, 1, 1.09]))); /* measured against the photographs, after tone mapping */ return rock(m, { fresh: !!o.fresh, relief: !!o.relief, tag: (o.fresh ? 'f' : 't' + JSON.stringify(look)) + (o.relief ? 'r' : ''), look }); },
    ground: (mode, p) => here(HALL.adopt(taLight(gateGroundMaterial(mode, p), { roof: true })), 'g'),
    lit: (m, o) => here(HALL.adopt(taLight(m, { roof: true, ...o })), 'l'),
    casts: PIC.casts, walls: PIC.walls, hook: PIC.hook,
  };
}
const FRESH = /* glsl */`
      { vec2 rp = vec2(dot(vWp, T0), dot(vWp, B0)); vec4 y1 = sk(0.0, rp * vec2(1.0, 0.7) + 3.3, 4.1, gF), y2 = sk(1.0, rp * vec2(0.8, 1.0) + 1.7, 3.7, gF), y3 = sk(1.0, rp.yx * vec2(1.0, 0.7) + 0.6, 1.9, gF); float bd = TN(vec2(rp.x * 0.013, rp.y * 0.31 + 0.05 * d.r), 0.31).g;
        // newly cut: no clouds; the strokes of the toothed chisel, the rock's level beds, faintly, and here and there a rougher place
        c *= (0.97 + 0.06 * bd) * clamp(1.0 + 0.28 * y2.b + 0.2 * y3.b + 0.15 * y1.b * smoothstep(0.5, 0.58, y1.a + (d.b - 0.5) * 0.1), 0.6, 1.3); }`;
// the atlas' second channel as built: 0.5 bare stone, toward 0 blue, toward 1 brown-red
const PAINT = /* glsl */`
      { float pg = texture2D(rTex, vUv).g; pg = (pg * 2.0 - 1.0) * step(0.05, pg); float wear = 0.62 + 0.25 * b.g; c = mix(c, vec3(0.128, 0.05, 0.038) * (0.85 + 0.3 * d.r), clamp(pg, 0.0, 1.0) * wear); c = mix(c, vec3(0.032, 0.075, 0.15) * (0.85 + 0.3 * d.r), clamp(-pg, 0.0, 1.0) * wear); }`;

export const ROCK = { N: place('N'), S: place('S'), U: place('U', { half: 26, look: [0, 12, 6] }) };
export const nearTomb = (cam, id, d) => { const a = cam.matrixWorld.elements, T = TOMB[id], p = toSite(T.cx, 0, T.cz); return Math.hypot(a[12] - p.x, a[14] - p.z) < d; };

export const meta = {
  id: 'persepolis-site/tomb-stone', name: { fa: 'سنگ آرامگاه‌های کوه', en: 'The rock of the tombs on the mountain' }, kind: 'material', place: 'persepolis-site', made: 'code',
  sources: ['src/scenes/persepolis-site/PLAN.md#part-9-the-tombs-on-the-mountain'],
};
export function build(ctx = {}) { return ROCK.N.stone({ fresh: ctx.era === 'complete' }); }

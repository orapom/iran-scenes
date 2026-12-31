// One shader for the plain outdoor materials. What the scene lays over three.js' own standard material (context.js, night-pools.js: walls that weather, floodlight from below, shade in a recess and the paving's light
// thrown back into it, lamps' pools on the ground, grounds worn by use) comes in some dozen mixtures, and a phone's card makes each mixture a shader of its own, 0.18 s each (31 Dec 2026). Here a finished text is taken apart:
// where it is three.js' own plus these pieces and nothing else, it becomes the text that holds them all, each behind a switch, with its numbers as uniforms. What is switched off costs one comparison; the picture
// is the same. A text with anything else in it, or with its pieces in another order, stays as it is.
import { DataTexture } from 'three';
import { LIGHTS } from './light-skip.js';

const N = '(-?\\d+(?:\\.\\d+)?)', esc = (s) => s.replace(/\s+/g, ' ').replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), rx = (s) => new RegExp(` ?${esc(s).replaceAll('~', N)}`);
const AGED = `{ vec2 h = vec2(vFl.x + vFl.z * 0.93, vFl.y); vec4 a0 = texture2D(uAge, h / 9.0), a1 = texture2D(uAge, h / 2.7 + 0.4), st = texture2D(uAge, vec2(h.x / 1.9, h.y / 26.0)), s2 = texture2D(uAge, vec2(h.x / 0.6, h.y / 14.0) + 0.3);
      float run = smoothstep(0.5, 0.78, st.r * 0.65 + s2.g * 0.35) * smoothstep(0.35, 0.6, a0.b), foot = 1.0 - smoothstep(0.05, 0.55 + 0.7 * a1.r, vFl.y);
      vec3 w = mix(vec3(0.93, 0.92, 0.9), vec3(1.05, 1.045, 1.03), smoothstep(0.35, 0.65, a0.r)); w *= mix(vec3(1.0), vec3(0.74, 0.71, 0.66), run * 0.75); w *= mix(vec3(1.0), vec3(0.7, 0.66, 0.6), foot * 0.7); w *= 1.0 - 0.14 * smoothstep(0.6, 0.75, a1.g); diffuseColor.rgb *= mix(vec3(1.0), w, ~); }`;
const TROD = `{ vec4 a0 = texture2D(uAge, vTr / 31.0), a1 = texture2D(uAge, vTr.yx / 9.0 + 0.3), a2 = texture2D(uAge, vTr / 2.6 + 0.7), a3 = texture2D(uAge, vTr / 0.7); float far = 1.0 - smoothstep(12.0, 60.0, length(vViewPosition));
      vec2 cell = floor(vTr / vec2(4.1, 4.7)); float hh = fract(sin(dot(cell, vec2(127.1, 311.7))) * 43758.5); vec2 q = fract(vTr / vec2(4.1, 4.7)); float patchy = step(0.8, hh) * step(0.08, q.x) * step(q.x, 0.35 + hh * 0.62) * step(0.1, q.y) * step(q.y, 0.92);
      float pool = a1.r * 0.7 + a2.g * 0.3, wet = smoothstep(0.52, 0.62, pool), rim = smoothstep(0.5, 0.53, pool) * (1.0 - smoothstep(0.53, 0.57, pool));
      vec3 w = mix(vec3(0.87, 0.87, 0.88), vec3(1.07, 1.05, 1.02), smoothstep(0.35, 0.65, a0.g)); w *= mix(vec3(1.0), vec3(0.78, 0.76, 0.74), wet * 0.6); w *= 1.0 - rim * 0.13; w *= mix(vec3(1.0), hh > 0.9 ? vec3(0.8, 0.81, 0.83) : vec3(1.12, 1.11, 1.09), patchy * 0.8); w *= 1.0 - 0.35 * smoothstep(0.72, 0.8, a3.b) * smoothstep(0.5, 0.65, a2.r) * far; w *= 0.94 + 0.12 * a3.g; diffuseColor.rgb *= mix(vec3(1.0), w, ~); }`;
// the pieces, in the order in which they are worked out: ~ stands for a number of the material's own
const COLOUR = [AGED, TROD, 'diffuseColor.rgb *= mix(1.0, ~, smoothstep(0.0, 1.0, (~ - vFl.z) / ~));', 'diffuseColor.rgb *= mix(1.0, uSunk, smoothstep(0.0, 1.0, (~ - abs(vFl.x)) / 3.0));'];
const LIGHT = ['totalEmissiveRadiance += diffuseColor.rgb * texture2D(uYard, (vYd - vec2(~, ~)) / ~).rgb * uYardN * ~;', 'totalEmissiveRadiance += diffuseColor.rgb * texture2D(uPool, (vPl - vec2(~, ~)) / ~).rgb * uPoolN * ~;',
  'totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.96, 0.88) * ~ * (1.0 - uDark) * mix(1.0, 0.7, clamp(vFl.y / 10.0, 0.0, 1.0));', 'totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.96, 0.9) * uBounce * (1.0 - uDark) * mix(1.1, 0.75, clamp(vFl.y / 10.0, 0.0, 1.0));',
  '{ float fh = clamp((vFl.y - ~) / ~, 0.0, 1.0); vec3 fv = normalize(vViewPosition); totalEmissiveRadiance *= mix(~, 1.0, smoothstep(~, ~, vFl.y)) * mix(1.15, ~, pow(fh, 0.8)) * (0.86 + 0.14 * sin(vFl.x * 1.05 + 0.6) * (1.0 - fh)) * (0.45 + 0.6 * clamp(dot(normal, fv), 0.0, 1.0)); }'];
const HEADS = ['varying vec2 vPl; uniform sampler2D uPool; uniform float uPoolN;', 'varying vec2 vYd; uniform sampler2D uYard; uniform float uYardN;', 'uniform sampler2D uAge; varying vec2 vTr;', 'uniform sampler2D uAge;', 'uniform float uDark, uBounce;', 'uniform float uDark;', 'uniform float uSunk;', 'varying vec3 vFl;'];
const VERTEX = ['varying vec3 vFl;', 'varying vec2 vYd;', 'varying vec2 vPl;', 'varying vec2 vTr;', 'vFl = (modelMatrix * vec4(position, 1.0)).xyz;', 'vYd = (modelMatrix * vec4(position, 1.0)).xz;', 'vPl = (modelMatrix * vec4(position, 1.0)).xz;', 'vTr = (modelMatrix * vec4(position, 1.0)).xz;'];
const ALL = [...COLOUR, ...LIGHT].map((text) => ({ text, rx: rx(text), n: text.split('~').length - 1 })); let at = ALL.length; for (const p of ALL) { p.at = at; at += p.n; }
// a number of a piece is known to four places after the point, as it stood in the text
const flat = (s) => s.replace(/\s+/g, ' ').trim(), cut = (s, L) => { for (const x of L) s = s.replace(` ${x}`, ''); return s; };
const whole = (L, k0) => L.map((t, i) => { let n = ALL[k0 + i].at; return `if (uFx[${k0 + i}] > 0.5) { ${t.replace(/~/g, () => `uFx[${n++}]`).replace(/vTr\.yx/g, 'vFl.zx').replace(/v(Tr|Yd|Pl)\b/g, 'vFl.xz')} }`; }).join('\n');
let none = null, made = null; const empty = () => { if (!none) { none = new DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); none.needsUpdate = true; } return none; };
// takes the shader as the material's own patch left it, and three.js' own text L; true when it now is the shared one
export function shareOne(sh, L) {
  const lit = '#include <lights_fragment_begin>', f = flat(sh.fragmentShader.replace(LIGHTS, lit)), v = flat(sh.vertexShader); if (!sh.fragmentShader.includes(LIGHTS) || cut(v, VERTEX) !== (L.flatV ??= flat(L.vertexShader))) return false; let rest = f; const X = new Array(at).fill(0), places = [];
  for (const [i, p] of ALL.entries()) { const m = p.rx.exec(rest); if (!m) continue; places.push([i, f.indexOf(m[0].trim())]); X[i] = 1; for (let q = 0; q < p.n; q++) X[p.at + q] = Number(m[q + 1]); rest = rest.replace(m[0], ''); }
  if (cut(rest, HEADS) !== (L.flatF ??= flat(L.fragmentShader))) return false; for (let i = 1; i < places.length; i++) if (places[i][0] > COLOUR.length && places[i - 1][0] >= COLOUR.length && places[i][1] < places[i - 1][1]) return false;
  made ??= { v: L.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vFl;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvFl = (modelMatrix * vec4(position, 1.0)).xyz;'),
    f: L.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vFl; uniform float uFx[${at}]; uniform sampler2D uAge, uPool, uYard; uniform float uPoolN, uYardN, uDark, uBounce, uSunk;`).replace('#include <color_fragment>', `#include <color_fragment>\n${whole(COLOUR, 0)}`).replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n${whole(LIGHT, COLOUR.length)}`).replace(lit, () => LIGHTS) };   // (the lights as light-skip.js wants them)
  sh.vertexShader = made.v; sh.fragmentShader = made.f; const U = sh.uniforms; U.uFx = { value: X }; for (const k of ['uAge', 'uPool', 'uYard']) U[k] ||= { value: empty() }; for (const k of ['uPoolN', 'uYardN', 'uDark', 'uBounce', 'uSunk']) U[k] ||= { value: 0 }; return true;
}

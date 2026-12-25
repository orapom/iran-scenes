// The terrace's open ground today, one material over terrace.js's top: the courts between the gate, the Apadana and the Hundred Columns under pale blue-grey gravel, raked and driven smooth, a reddish patch where it gives out; the
// unlevelled north-western quarter in dry straw grass over red-brown earth, with rock showing and the paths people have trodden over it; the bank under the north fortification. Where each lies: the satellite (PLAN.md, "Part 10");
// the colours: the same and photographs. It is ground.js's soil with its last word on the colour, so the night's lamps and the site's shadows stay as they were.
import { groundMaterial } from './ground.js';
import { apaLampU, apaFires, ROW_GLSL } from './apadana-stone.js';
import { lampU } from './stone.js';

// the trodden ways of the north-western quarter, terrace metres (satellite)
export const WAYS = [[[8, -34], [22, -42], [40, -52], [53, -57], [65, -59], [72, -60], [80, -56], [95, -51], [108, -46], [117, -43], [128, -45], [141, -47]], [[70, -23], [82, -27], [88, -36], [100, -39], [124, -39.5]], [[116, -43], [113, -34], [112, -24]], [[133, -66], [139, -58], [143, -49]], [[15, -98], [16, -80], [20, -60], [22, -42]]];
// as built, where feet and wheels went over the courts, from door to door: ours, the doors are attested
const YARDS = [[[53, 0], [96, 0], [130, 4], [160, 6]], [[38, 14], [38, 40], [44, 62]], [[38, 40], [70, 34], [100, 30]], [[100, 0], [128, 34], [138, 70], [139, 120]], [[160, 6], [184, 24], [186, 78]]];
// complete: as built, the courts of trodden mud plaster, the hill in the north-west under grass and earth without the visitors' ways
export function terraceSoil(complete = false) {
  const m = groundMaterial('soil', complete), prev = m.onBeforeCompile, ck = m.customProgramCacheKey, f = (x) => Number(x).toFixed(2), S = WAYS.flatMap((w) => w.slice(1).map((b, i) => [...w[i], ...b])), Q = YARDS.flatMap((w) => w.slice(1).map((b, i) => [...w[i], ...b]));
  m.onBeforeCompile = (sh, r) => {
    prev(sh, r); const a = sh.fragmentShader.replace('void main() {', `float segD(vec2 p, vec4 s) { vec2 d = s.zw - s.xy, q = p - s.xy; return length(q - d * clamp(dot(q, d) / dot(d, d), 0.0, 1.0)); }
      void main() {`).replace('diffuseColor.rgb = col;', `
      { float nk = 1.0 - smoothstep(0.004, 0.03, fw), mk = 1.0 - smoothstep(0.05, 0.4, fw); vec2 rp = tp * mat2(0.8, 0.6, -0.6, 0.8);
        vec4 n1 = texture2D(nTex, rp * 0.013 + 0.31), n2 = texture2D(nTex, rp * 0.057 + 0.11), n3 = texture2D(nTex, rp * 0.31 + 0.7), n4 = texture2D(nTex, tp * 1.9 + 0.4), n5 = texture2D(nTex, rp * 7.0);
        // gravel; red-brown earth with dry grass standing in drifts (ground-grain.js)
        float jag = (n2.r - 0.5) * 9.0 + (n3.r - 0.5) * 5.0 + (n4.g - 0.5) * 1.2;
        float north = smoothstep(-13.0, -18.5, tp.y + jag * 0.5), court = 1.0 - north; vec2 q = tp - vec2(130.0, 34.0); court *= 1.0 - 0.85 * smoothstep(1.35, 0.6, length(q / vec2(13.0, 26.0)) + (n2.b - 0.5) * 0.55) * (0.72 + 0.28 * smoothstep(0.35, 0.6, n3.g + 0.2));
        court *= 1.0 - 0.8 * smoothstep(183.0, 195.0, tp.y + jag); court = max(court, smoothstep(-6.0, -9.0, tp.x + jag * 0.3) * smoothstep(-20.0, -10.0, tp.y));
        float wd = 99.0; vec4 W[${S.length}]; ${S.map((s, i) => `W[${i}] = vec4(${s.map(f).join(', ')});`).join(' ')} if (tp.y < -20.0) for (int i = 0; i < ${S.length}; i++) wd = min(wd, segD(tp, W[i])); wd += (n3.g - 0.5) * 0.9;
        court = clamp(court, 0.0, 1.0); { float ed = court * (1.0 - court) * 4.0, st9 = mix(0.5, n5.g * 0.65 + n4.b * 0.35, nk); court = mix(court, smoothstep(0.36, 0.64, court + (st9 - 0.5) * 1.5), smoothstep(0.12, 0.5, ed) * (0.2 + 0.8 * mk)); }
        vec2 bG = vec2(0.0), bE = vec2(0.0); float gG = 1.0, gE = 1.0; court = clamp(court, 0.0, 1.0); vec3 gr = vec3(0.4), so = vec3(0.4); if (court > 0.005 && !${complete}) gr = ggGravel(tp, fw, bG, gG); if (court < 0.995 || ${complete}) so = ggEarth(tp, fw, 0.72, ${complete ? '0.6' : '0.55'}, ${complete ? '0.6' : '0.25'}, bE, gE);
        // rock breaking through on the hill
        float hill = smoothstep(2.5, 5.5, vWp.y) * step(tp.y, -20.0) * step(tp.x, 132.0), ro = smoothstep(0.6, 0.68, n2.a * 0.55 + n3.a * 0.45) * hill; so = mix(so, vec3(0.4, 0.375, 0.335) * (0.75 + 0.5 * n4.r) * gE, ro * 0.85);
        vec3 gc = mix(so, gr, court); gBump = mix(bE, bG, court); gc = mix(gc, vec3(0.53, 0.435, 0.335) * (0.94 + 0.12 * n4.r) * mix(1.0, gE, 0.6), 0.85 * (1.0 - smoothstep(0.45, 1.0, wd)));
        ${complete ? `float yard = smoothstep(-14.0, -17.5, tp.y + jag * 0.5) > 0.5 ? 0.0 : 1.0; { vec4 wv = ggSlow(tp, 0.021), wm = ggSlow(tp, 0.13);   // the courts: rammed earth trodden smooth, one colour over metres; all the life in its grit, which lies loose beside the ways (photographs of trodden yards)
          float wy = 99.0; vec4 Y[${Q.length}]; ${Q.map((s, i) => `Y[${i}] = vec4(${s.map(f).join(', ')});`).join(' ')} for (int i = 0; i < ${Q.length}; i++) wy = min(wy, segD(tp, Y[i])); float tr = 1.0 - smoothstep(1.2, 4.6, wy + (n2.g - 0.5) * 4.0 + (n3.g - 0.5) * 1.6);
          float ek = 1.0 - 0.88 * smoothstep(0.02, 0.1, fw), wr = smoothstep(0.35, 0.72, wm.g * 0.3 + wv.b * 0.6 + (gE - 1.0) * 0.25 * nk + 0.05) * (1.0 - tr);
          vec3 fl = vec3(0.49, 0.412, 0.322) * (0.97 + 0.06 * wv.r) * mix(1.0, gE, (0.75 + 0.3 * wr) * (1.0 - 0.45 * tr) * ek); fl *= mix(vec3(1.0), vec3(0.96, 0.945, 0.925), wr); fl *= mix(vec3(1.0), vec3(1.13, 1.14, 1.155), tr); gc = mix(so, fl, yard); gBump = mix(bE, bE * mix(0.8, 0.4, tr), yard); }` : ''}
        col = gc; }
      diffuseColor.rgb = col;`); if (a === sh.fragmentShader || !a.includes('vec4 W[')) throw new Error('terrace-soil: the ground shader has changed its shape'); sh.fragmentShader = a;
    // the spill of the fittings before the Apadana's stairs on the gravel at their feet
    if (!complete) { Object.assign(sh.uniforms, { aRowP: apaLampU.aRowP, aRowD: apaLampU.aRowD, aLampCol: apaLampU.aLampCol, rowK: lampU.lampK }); sh.fragmentShader = a.replace('void main() {', `${ROW_GLSL}\n uniform vec3 aLampCol; uniform float rowK;\n void main() {`).replace('#include <lights_fragment_end>', `#include <lights_fragment_end>\n if (rowK > 0.001) reflectedLight.directDiffuse += material.diffuseColor * aLampCol * rowSpill(vWp) * rowK;`); }
  };
  m.customProgramCacheKey = () => ck.call(m) + '-terrace-soil' + (complete ? 'c' : ''); return complete ? apaFires(m) : m;
}
export const meta = {
  id: 'persepolis-site/terrace-soil', name: { fa: 'خاک و شن روی صفه', en: 'The gravel and earth of the terrace' }, kind: 'material', place: 'persepolis-site', made: 'code',
  sources: ['src/scenes/persepolis-site/PLAN.md#part-10-the-rest-of-the-terrace'],
};
export function build() { return terraceSoil(); }

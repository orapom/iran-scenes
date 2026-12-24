// Two grounds: the worn face of the paving seen near (nd22, bl08: a pitted, pecked face, stains, darker walked paths), laid over the slabs of
// paving-sheet.js in the shader from one shared noise sheet; and the street's grey setts laid in fans (bl10).
import { rng } from '../../tex.js';
import { canvas, tex } from './sheets.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/setts-sheet', name: { fa: 'قلوه‌سنگ خیابان و سایش سنگ‌فرش', en: 'Street setts, and the wear of the paving' },
  kind: 'material', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 2.4, d: 2.4, h: 0 },
  sources: ['reference photos bl10, nd22, bl08 (SOURCES.md)'],
  budget: { tris: 0, textures: 1 },
};
export function wornPaving(m, S) {
  const f = m.onBeforeCompile, key = m.customProgramCacheKey();
  m.onBeforeCompile = (sh, r) => { f.call(m, sh, r); sh.uniforms.uWorn = { value: S.U.noise }; const RF = /float roughnessFactor = roughness \* [^;]+;/.exec(sh.fragmentShader)?.[0] ?? '#include <roughnessmap_fragment>'; /* the marble has put its own line there: until pass 21 this whole step was looked for in vain and never ran */ sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uWorn; float gPeck;').replace(RF, `
    { float far = length(vViewPosition), near = 1.0 - smoothstep(4.0, 22.0, far); vec4 w0 = vec4(0.5), w3 = vec4(0.5), w5 = vec4(0.5); /* what is only seen near is only looked up near */ if (near > 0.0) { w0 = texture2D(uWorn, vMw / 1.13); w5 = texture2D(uWorn, vMw / 2.3 + 0.17); if (far < 7.0) w3 = texture2D(uWorn, vMw.yx / 0.23 + 0.31); } vec4 w1 = texture2D(uWorn, vMw / 17.0 + 0.37), w2 = texture2D(uWorn, vMw.yx / 4.1);  float close = 1.0 - smoothstep(2.0, 7.0, far);
      { float mg = dot(diffuseColor.rgb, vec3(0.3333)); diffuseColor.rgb = mix(diffuseColor.rgb, mg * vec3(1.075, 1.0, 0.905), 0.55); }   // one warm beige with hardly a difference from slab to slab (mh-16, bl08)
      gPeck = (w0.a + w0.b - 1.0) * near + (w3.a + w3.b - 1.0) * 0.75 * close; float stain = smoothstep(0.56, 0.74, w2.r) * smoothstep(0.42, 0.6, w1.g), path = smoothstep(0.42, 0.62, w1.r);
      diffuseColor.rgb *= 1.0 + gPeck * 0.13; diffuseColor.rgb *= mix(vec3(1.0), vec3(0.8, 0.77, 0.73), stain * 0.8); diffuseColor.rgb *= mix(vec3(0.945, 0.935, 0.925), vec3(1.035, 1.03, 1.025), path);
      // whole stretches laid of another load of stone, rosier or greyer (nd22); drops and spots that never come out
      vec4 w4 = texture2D(uWorn, vMw / 41.0 + 0.61); diffuseColor.rgb *= mix(vec3(0.985, 0.985, 0.975), vec3(1.02, 0.985, 0.95), smoothstep(0.4, 0.6, w4.r)); diffuseColor.rgb *= 1.0 - 0.3 * smoothstep(0.75, 0.82, w5.a) * smoothstep(0.5, 0.6, w2.a) * (0.35 + 0.65 * near); { vec4 w6 = texture2D(uWorn, vMw / 7.3 + 0.83); float run = smoothstep(0.5, 0.72, w6.b * 0.6 + w2.r * 0.4), rim = smoothstep(0.44, 0.5, w6.b) * (1.0 - smoothstep(0.5, 0.56, w6.b)); diffuseColor.rgb *= vec3(1.04, 0.975, 0.905) * (1.0 - 0.11 * run - 0.05 * rim); }   // rose buff as a whole, dried puddles with their dark rims (nd22, bl07, bl08)
       diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.02, 0.96, 0.89), smoothstep(0.5, 0.68, w2.g) * 0.28); }
      { float yard = 1.0 - smoothstep(34.4, 35.2, vMw.y), g0 = dot(diffuseColor.rgb, vec3(0.3333)); diffuseColor.rgb = mix(diffuseColor.rgb, g0 * vec3(1.155, 1.012, 0.835), yard * 0.72); }   // inside the fence the stone is a paler, greyer beige than on the square (dh-court-paving-above: red to green 1.05; bl08 on the square: 1.09)
    ${RF}
    roughnessFactor = clamp(roughnessFactor * (1.0 + gPeck * 0.7), 0.12, 1.0);`); };
  m.customProgramCacheKey = () => key + '-worn'; return m;
}
export function settsSheet() {   // 2.4 m a repeat: two fans across, every second row shifted
  const N = 768, [c, g] = canvas(N, N), R = rng(12), F = N / 2; g.fillStyle = '#5c5852'; g.fillRect(0, 0, N, N);
  for (let row = -1; row < 5; row++) for (let i = -1; i < 3; i++) { const cx = (i + (row & 1) / 2) * F + F / 2, cy = N - row * F / 2 + F / 2; g.save(); g.beginPath(); g.arc(cx, cy, F * 0.72, Math.PI, 0); g.closePath(); g.clip(); g.fillStyle = '#5c5852'; g.fillRect(cx - F, cy - F, F * 2, F * 2);
    for (let k = 0; k < 9; k++) { const r = F * (0.7 - k * 0.077), n = Math.max(3, Math.round(Math.PI * r / 34)), rr = rng(k * 31 + ((i + 4) % 2) * 7 + ((row + 4) % 4) * 131); for (let q = 0; q < n; q++) { const a = Math.PI * (1 + (q + 0.5) / n), v = 112 + rr() * 44; g.save(); g.translate(cx + Math.cos(a) * r, cy + Math.sin(a) * r); g.rotate(a + Math.PI / 2 + (rr() - 0.5) * 0.1); g.fillStyle = `rgb(${v},${v * 0.97},${v * 0.92})`; const w = Math.PI * r / n * 0.86, h = F * 0.066; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 5); g.fill(); g.fillStyle = 'rgba(255,255,250,0.12)'; g.fillRect(-w * 0.4, -h * 0.4, w * 0.7, h * 0.3); g.restore(); } } g.restore(); }
  for (let i = 0; i < 6000; i++) { g.fillStyle = R() < 0.5 ? 'rgba(40,38,34,0.12)' : 'rgba(255,250,240,0.08)'; g.fillRect(R() * N, R() * N, 2, 2); } return tex(c);
}

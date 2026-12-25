// The carved stone of a relief seen from as near as one can stand: slopes, open sky and height from the relief's own map (sculpt/), its
// colour of today from the tint map, and over both the limestone's grain, worked out from the stone's own picture and one noise picture.
import { MeshStandardMaterial, Color, Vector3 } from 'three';

export const meta = {
  id: 'bishapur/relief-stone', name: { fa: 'سنگ تراشیدهٔ نقش‌برجسته', en: 'Carved limestone of a relief' }, kind: 'material', place: 'bishapur', made: 'code',
  size: { w: 1, d: 1, h: 1 }, sources: ['r06', 'r08', 'r10', 'r13', 'b083'], budget: { tris: 0 },
};
// maps: { form (slopes in r and g, open sky in b), tint or null }; T: the way to the right as one looks at it, N: out of the rock, both in the world
export function reliefMat(maps, detail, noise, T, N, whole = false, curved = false) {
  const m = new MeshStandardMaterial({ color: 0xffffff, roughness: 0.93, metalness: 0, map: detail.map }); m.userData.bounce = { value: new Color(0, 0, 0) };
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uForm: { value: maps.form }, uNz: { value: noise }, [curved ? 'uT0' : 'uT']: { value: new Vector3(...T) }, [curved ? 'uN0' : 'uN']: { value: new Vector3(...N) }, uBounce: m.userData.bounce }); if (maps.tint) sh.uniforms.uTint = { value: maps.tint };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vR; varying vec2 vM; varying vec3 vWp; varying vec3 vNf;\nattribute vec2 aM;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvR = uv; vM = aM; vWp = position; vNf = normal;');
    if (curved) sh.vertexShader = sh.vertexShader.replace('attribute vec2 aM;', 'attribute vec2 aM, aT; attribute float aD; varying vec3 vT; varying float vD;').replace('vNf = normal;', 'vNf = normal; vT = vec3(aT.x, 0.0, aT.y); vD = aD;');
    const local = (s) => (curved ? s.replace('dot(vWp, uN)', 'vD').replace('normalize(uN * 0.62 - uT * 0.66', 'normalize(mix(uN0, uN, 0.5) * 0.62 - mix(uT0, uT, 0.5) * 0.66') : s);
    sh.fragmentShader = local(sh.fragmentShader.replace('#include <common>', `#include <common>
      uniform sampler2D uForm, uNz; ${maps.tint ? 'uniform sampler2D uTint;' : ''} uniform vec3 ${curved ? 'uT0, uN0' : 'uT, uN'}, uBounce; ${curved ? 'varying vec3 vT; varying float vD;\n      #define uT normalize(vT)\n      #define uN normalize(vec3(-vT.z, 0.0, vT.x))\n' : ''} varying vec2 vR, vM; varying vec3 vWp, vNf; vec3 gW; float gA;`)
      .replace('#include <map_fragment>', `
      vec4 fm = texture2D(uForm, vR); vec3 Ng = normalize(vNf); float steep = smoothstep(0.85, 0.35, dot(Ng, uN)); fm = mix(fm, textureLod(uForm, vR, 3.5), steep * 0.7); float dist = length(vViewPosition), nr = smoothstep(16.0, 3.0, dist);
      vec2 s = fm.xy * 2.0 - 1.0; vec2 qM = vM + dot(vWp, uN) * vec2(0.9, 0.7);   // on a steep side the grain runs on into the depth
      vec4 n1 = texture2D(uNz, qM * 0.21), n2 = texture2D(uNz, qM * 0.9 + 0.3), n3 = texture2D(uNz, qM * 3.7); vec3 g1 = texture2D(map, qM * 0.55).rgb, g2 = texture2D(map, qM * 1.9 + 0.4).rgb;
      // grain: small pits and crystals, as a slope of their own
      float e = 0.004; vec2 gr = vec2(texture2D(map, qM * 1.9 + 0.4 + vec2(e, 0.0)).g - g2.g, texture2D(map, qM * 1.9 + 0.4 + vec2(0.0, e)).g - g2.g); s -= gr * nr * ${whole ? '0.7' : '1.1'};
      s /= max(1.0, length(s) * 1.03); gW = normalize(uT * s.x + vec3(0.0, 1.0, 0.0) * s.y + uN * sqrt(max(0.02, 1.0 - dot(s, s)))); gA = mix(fm.b, max(fm.b, 0.5), steep); gW = normalize(mix(gW, Ng, steep * 0.3));
      vec3 stone = vec3(0.70, 0.578, 0.455) * (${whole ? '0.98 + 0.22 * (n1.r - 0.5)' : '0.84 + 0.30 * n1.r'}); ${maps.tint ? '{ vec3 q = texture2D(uTint, vR).rgb * 1.3; stone *= q * mix(vec3(1.0), q, 0.8); }' : 'stone *= vec3(1.04, 1.02, 0.98);'}
      stone *= mix(vec3(1.0), g1 * 1.3, ${whole ? '0.42' : '0.36'}) * (1.0 + (n2.g - 0.5) * ${whole ? '0.20' : '0.26'} + (n3.b - 0.5) * 0.12 * nr);
      ${whole ? '' : '// what stands out is rubbed pale, what lies deep holds dust and lichen\n      stone *= mix(vec3(0.60, 0.55, 0.50), vec3(1.07), smoothstep(0.25, 0.95, gA + (n2.r - 0.5) * 0.2)); stone = mix(stone, stone * vec3(1.35, 1.33, 1.28), smoothstep(0.73, 0.8, n3.g) * nr * 0.6);'}
      ${whole && curved ? `// fresh cut in 270: the grey and buff of the beds show in broad soft bands, warmer where the rock is today, and the ground, left rougher than the figures, looks a little darker
      vec4 w1 = texture2D(uNz, vec2(vM.x * 0.031 + 0.1, vM.y * 0.085 + vM.x * 0.012)), w2 = texture2D(uNz, vM * vec2(0.11, 0.24) + 0.6); float warm = smoothstep(0.35, 0.68, w1.r * 0.7 + w2.g * 0.3 + 0.16 * smoothstep(1.4, 0.2, vM.x) + 0.12 * smoothstep(7.2, 8.4, vM.x) - 0.06);
      stone *= mix(vec3(0.86, 0.945, 1.10), vec3(1.06, 1.0, 0.92), warm) * (0.93 + 0.22 * w2.r); stone *= mix(0.80, 1.05, smoothstep(0.45, 0.98, gA)) * (1.0 + 0.10 * (n3.r - 0.5));` : ''}
      diffuseColor.rgb = stone;`)
      .replace('#include <normal_fragment_maps>', 'normal = normalize((viewMatrix * vec4(gW, 0.0)).xyz);')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      reflectedLight.directSpecular *= 0.1; reflectedLight.indirectSpecular *= 0.25;
      // under its roof of rock the panel has light only from before it, more from the open morning side: so the carving is lit from the front left
      vec3 L = normalize(uN * 0.62 - uT * 0.66 + vec3(0.0, 0.34, 0.0)); float side = clamp(dot(gW, L), 0.0, 1.0) / 0.62; float open = pow(gA, 1.25);
      reflectedLight.indirectDiffuse += diffuseColor.rgb * uBounce * 0.62; reflectedLight.indirectDiffuse *= ${curved ? 'mix(0.42, 1.06, side)' : 'mix(0.30, 1.18, side)'} * mix(0.16, 1.0, open);
      reflectedLight.directDiffuse *= mix(0.55, 1.0, open);`));
  };
  m.customProgramCacheKey = () => 'bsp-relief' + (curved ? 'h' : '') + (whole ? 'w' : 't') + (maps.tint ? 'c' : ''); return m;
}

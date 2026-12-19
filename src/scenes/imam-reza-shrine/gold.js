// Gold, and what it reflects. Gilded copper only looks like gold when it mirrors something, so the shrine gets two
// small prefiltered environments made at start-up: by day the Mashhad sky (deep blue overhead, pale at the horizon,
// the sun's glare), the pale marble courtyard below and the blue tile walls round it; by night a black sky, the
// courtyard's lamps as bright spots round the horizon and the floodlit paving below. The gold material uses them
// with the plate texture (tone, polish and seams per plate) and, at night, the floodlights: a warm wash that is
// strongest low on each surface and on the faces turned to the courtyard, as the photos show.
import {
  Scene, Mesh, SphereGeometry, ShaderMaterial, BackSide, PMREMGenerator, MeshStandardMaterial, Color, Vector3,
} from 'three';

export function environments(renderer, sunDir) {
  const pm = new PMREMGenerator(renderer);
  const make = (night) => {
    const sc = new Scene();
    const mat = new ShaderMaterial({
      side: BackSide, depthWrite: false,
      uniforms: { uSun: { value: sunDir.clone() }, uNight: { value: night } },
      vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform vec3 uSun; uniform float uNight; varying vec3 vD;
        void main(){
          vec3 d = normalize(vD); float y = d.y;
          vec3 c;
          if (uNight < 0.5) {
            // a bright Mashhad sky: deep blue high up, milky toward the horizon, brighter on the sun's side, a few
            // soft clouds; gold only looks like gold when it mirrors this
            vec3 top = vec3(0.30, 0.50, 1.0), hor = vec3(1.25, 1.3, 1.38);
            c = mix(hor, top, pow(clamp(y, 0.0, 1.0), 0.45));
            float sa = max(dot(normalize(vec3(d.x, 0.0, d.z)), normalize(vec3(uSun.x, 0.0, uSun.z))), 0.0);
            c *= 0.8 + 0.45 * sa;
            float cl = sin(d.x * 9.0 + sin(d.z * 7.0) * 2.0) * sin(d.z * 11.0 + d.y * 5.0);
            c = mix(c, vec3(1.45, 1.45, 1.5), smoothstep(0.35, 0.9, cl) * smoothstep(0.08, 0.3, y) * 0.5);
            // what stands round the courtyard: the tile walls (dark blue with pale frames and lit niches) up to ~12 deg,
            // a pale parapet line, and above them on some sides roofs, domes and the other gold
            float wall = smoothstep(-0.005, 0.01, y) * (1.0 - smoothstep(0.17, 0.2, y));
            float az = atan(d.z, d.x);
            vec3 wc = mix(vec3(0.16, 0.22, 0.42), vec3(0.55, 0.6, 0.68), 0.35 + 0.35 * sin(az * 60.0) * sin(y * 120.0));
            c = mix(c, wc, wall);
            c = mix(c, vec3(1.1, 1.08, 1.0), smoothstep(0.195, 0.2, y) * (1.0 - smoothstep(0.205, 0.215, y)));
            float roofs = step(0.2, y) * (1.0 - smoothstep(0.22, 0.27 + 0.06 * sin(az * 5.0), y)) * step(0.0, sin(az * 3.0 + 1.0));
            c = mix(c, vec3(0.85, 0.82, 0.76), roofs * 0.7);
            // the courtyard: pale sunlit marble, people dark on it
            if (y < 0.0) c = mix(vec3(0.95, 0.92, 0.86), vec3(0.5, 0.48, 0.45), clamp(-y * 1.5, 0.0, 1.0));
            float s = max(dot(d, uSun), 0.0);
            c += vec3(1.0, 0.95, 0.85) * (pow(s, 600.0) * 60.0 + pow(s, 16.0) * 1.2 + pow(s, 3.0) * 0.25);
          } else {
            c = mix(vec3(0.02, 0.03, 0.06), vec3(0.005, 0.008, 0.02), clamp(y, 0.0, 1.0));
            // lamps round the courtyard and the lit arcades: warm and white specks low down
            float a = atan(d.z, d.x);
            float band = smoothstep(-0.02, 0.04, y) * (1.0 - smoothstep(0.1, 0.22, y));
            c += band * (vec3(0.35, 0.42, 0.5) * 0.6 + vec3(1.0, 0.8, 0.5) * pow(max(0.0, sin(a * 23.0)), 30.0) * 3.0);
            c += vec3(1.0, 0.75, 0.45) * pow(max(0.0, sin(a * 7.0 + 1.0)), 60.0) * band * 4.0;
            if (y < 0.0) c = mix(vec3(0.5, 0.38, 0.22), vec3(0.18, 0.14, 0.1), clamp(-y * 1.6, 0.0, 1.0));
          }
          gl_FragColor = vec4(c, 1.0);
        }`,
    });
    sc.add(new Mesh(new SphereGeometry(10, 64, 32), mat));
    const rt = pm.fromScene(sc, 0, 0.1, 100);
    mat.dispose();
    return rt.texture;
  };
  const env = { day: make(0), night: make(1) };
  pm.dispose();
  return env;
}

// The gold. `tex` is the plate texture (tint in RGB, roughness in A) repeating every `metres`; UVs come from the
// geometry (scaled by `rep`). U carries uLamp (0 by day, 1 by night) and the flood colour.
export function goldMaterial(U, tex, env, o = {}) {
  const m = new MeshStandardMaterial({
    color: new Color(o.color ?? 0xf0bd62), metalness: 1, roughness: o.rough ?? 0.26,
    map: tex ? tex.map : null, normalMap: tex ? tex.normalMap : null, envMap: env.day, envMapIntensity: o.env ?? 1.15,
  });
  if (o.rep && tex) m.userData.rep = o.rep;
  const floodK = o.flood ?? 1, key = o.key || 'gold';
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uLamp: U.uLamp, uGoldFlood: U.uGoldFlood, uFloodY: { value: o.floodY ?? new Vector3(0, 30, 1) }, uRep: { value: o.rep ?? 1 }, tGData: { value: o.data || null }, uGlowCol: o.glowCol ? { value: o.glowCol } : U.uGoldGlow });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWq; varying vec3 vNw;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWq = (modelMatrix * vec4(transformed, 1.0)).xyz; vNw = normalize(mat3(modelMatrix) * objectNormal);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uLamp, uRep; uniform vec3 uGoldFlood, uFloodY, uGlowCol; uniform sampler2D tGData; varying vec3 vWq; varying vec3 vNw;')
      .replace('#include <map_fragment>', m.map ? `vec4 gT = texture2D(map, vMapUv * uRep); diffuseColor.rgb *= gT.rgb;` : 'vec4 gT = vec4(1.0, 1.0, 1.0, 0.25);')
      .replace('#include <normal_fragment_maps>', m.normalMap ? `{ vec3 mapN = texture2D(normalMap, vNormalMapUv * uRep).xyz * 2.0 - 1.0; mapN.xy *= normalScale; normal = normalize(tbn * mapN); }` : '')
      .replace('#include <roughnessmap_fragment>', o.data ? `vec4 gDd = texture2D(tGData, vMapUv); float roughnessFactor = roughness * (0.6 + 1.2 * gDd.g);` : `float roughnessFactor = roughness * (0.55 + 1.6 * gT.a);`)
      .replace('#include <aomap_fragment>', `#include <aomap_fragment>
        ${o.ao ? `{ float dd = clamp((${o.ao[0].toFixed(2)} - vWq.z) / ${o.ao[1].toFixed(2)}, 0.0, 1.0); float ao = mix(0.8, ${(o.ao[2] ?? 0.4).toFixed(2)}, dd); reflectedLight.indirectSpecular *= ao; reflectedLight.indirectDiffuse *= ao; reflectedLight.directSpecular *= ao; }` : ''}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        {
          // floodlights from below and from the courtyard (north, +z): brightest low on each surface and on faces
          // turned toward the lamps; uFloodY = (base height, fade height, facing weight)
          float h = clamp((vWq.y - uFloodY.x) / uFloodY.y, 0.0, 1.0);
          float face = 0.45 + 0.55 * clamp(dot(normalize(vNw), normalize(vec3(-0.15, 0.25, 1.0))), 0.0, 1.0);
          float up = mix(1.0, 0.55, h);
          totalEmissiveRadiance += uLamp * ${(floodK * 0.7).toFixed(3)} * uGoldFlood * diffuseColor.rgb * mix(1.0, face, uFloodY.z) * up * (0.75 + 0.5 * gT.r);
          ${o.data ? 'totalEmissiveRadiance += uLamp * gDd.r * uGlowCol * 1.4;' : ''}
        }`);
  };
  m.customProgramCacheKey = () => 'irs-' + key;
  return m;
}

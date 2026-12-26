// Gold, and what it reflects. Gilded copper only looks like gold when it mirrors something, so the shrine gets two
// small prefiltered environments made at start-up: by day the Mashhad sky (deep blue overhead, pale at the horizon,
// the sun's glare), the pale marble courtyard below and the blue tile walls round it; by night a black sky, the
// courtyard's lamps as bright spots round the horizon and the floodlit paving below. The gold material uses them
// with the plate texture (tone, polish and seams per plate) and, at night, the floodlights: a warm wash that is
// strongest low on each surface and on the faces turned to the courtyard, as the photos show.
import {
  Scene, Mesh, SphereGeometry, ShaderMaterial, BackSide, PMREMGenerator, MeshStandardMaterial, Color, RGFormat, Vector3,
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
            // a bright Mashhad sky: deep blue overhead, milky toward the horizon, brighter on the sun's side, and a few
            // big soft clouds (smooth, so the gold shows broad calm highlights as in the photos, not blotches)
            vec3 top = vec3(0.22, 0.42, 1.0), hor = vec3(1.3, 1.34, 1.4);
            c = mix(hor, top, pow(clamp(y, 0.0, 1.0), 0.5));
            float sa = max(dot(normalize(vec3(d.x, 0.0, d.z)), normalize(vec3(uSun.x, 0.0, uSun.z))), 0.0);
            c *= 0.85 + 0.35 * sa;
            float az = atan(d.z, d.x);
            float cl = 0.5 + 0.5 * sin(az * 3.0 + 1.3) * sin(y * 7.0 + az * 2.0);
            c = mix(c, vec3(1.5, 1.5, 1.52), smoothstep(0.6, 0.95, cl) * smoothstep(0.1, 0.35, y) * (1.0 - smoothstep(0.6, 0.9, y)) * 0.55);
            // the roofs round the shrine and the city beyond: pale plaster and brick, a dark line of tile walls and
            // the arcades' pale frames just under the horizon, the far mountains as a soft grey rim
            // the courtyard round each gilded surface: its tiled arcades rise some 12 m on every side, so from the
            // iwan or the dome everything up to ~12 degrees above the horizon is dark navy tile with pale frames and
            // lit niches, the gold of the other buildings here and there; under it the pale marble. This dark rim is
            // what gives real gilding its deep brown-gold shadows and sharp bright edges.
            float wallTop = 0.2 + 0.03 * sin(az * 5.0) + 0.06 * smoothstep(0.7, 0.9, sin(az * 2.0 + 0.6));
            float wall = 1.0 - smoothstep(wallTop - 0.015, wallTop + 0.015, y);
            vec3 tile = mix(vec3(0.06, 0.08, 0.16), vec3(0.3, 0.34, 0.44), smoothstep(0.6, 0.95, sin(az * 46.0)) * 0.7);
            tile = mix(tile, vec3(0.75, 0.55, 0.25), smoothstep(0.92, 0.99, sin(az * 3.0 + 2.0)) * 0.8);   // other gold
            tile *= 0.8 + 0.4 * smoothstep(0.0, 0.18, y);
            c = mix(c, tile, wall);
            if (y < -0.05) {
              float t = clamp((-y - 0.05) * 4.0, 0.0, 1.0);
              c = mix(c, vec3(0.62, 0.62, 0.62), smoothstep(0.0, 0.6, t));   // the pale marble courtyard below
            }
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

// The gold. Options beyond colour/roughness: upMin (how far the night flood fades up a surface, default 0.55) and
// hDark [y0, y1, k] (light falls to k between heights y0 and y1, for a vault darkening upward); aoE (0-1: how much the
// baked vertex occlusion also dims the night flood, so recesses stay readable by night).
// `tex` is the plate texture (tint in RGB, roughness in A) repeating every `metres`; UVs come from the
// geometry (scaled by `rep`). U carries uLamp (0 by day, 1 by night) and the flood colour.
export function goldMaterial(U, tex, env, o = {}) {
  if (o.data) o.data.format = RGFormat;   // only glow and roughness are read
  const m = new MeshStandardMaterial({
    color: new Color(o.color ?? 0xe9b864), metalness: 1, roughness: o.rough ?? 0.26,
    map: tex ? tex.map : null, normalMap: tex ? tex.normalMap : null, envMap: env.day, envMapIntensity: o.env ?? 1.15,
  });
  if (o.rep && tex) m.userData.rep = o.rep;
  const floodK = o.flood ?? 1;
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uLamp: U.uLamp, uGoldFlood: U.uGoldFlood, uFloodY: { value: o.floodY ?? new Vector3(0, 30, 1) }, uRep: { value: o.rep ?? 1 }, tGData: { value: o.data || null }, uGlowCol: o.glowCol ? { value: o.glowCol } : U.uGoldGlow });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWq; varying vec3 vNw;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWq = (modelMatrix * vec4(transformed, 1.0)).xyz; vNw = normalize(mat3(modelMatrix) * objectNormal);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uLamp, uRep; uniform vec3 uGoldFlood, uFloodY, uGlowCol; uniform sampler2D tGData; varying vec3 vWq; varying vec3 vNw; vec3 gFac = vec3(0.5); float gFacK = 0.0;')
      .replace('#include <map_fragment>', m.map ? `vec4 gT = texture2D(map, vMapUv * uRep); ${o.even ? `gT = mix(gT, vec4(0.9, 0.87, 0.82, 0.2), ${o.even.toFixed(2)});` : ''} diffuseColor.rgb *= gT.rgb;` : 'vec4 gT = vec4(1.0, 1.0, 1.0, 0.25);')
      .replace('#include <color_fragment>', `#include <color_fragment>
        ${o.facets ? `{
          // mirror mosaic (aine-kari): small diamond facets of mirror glass set in the gilding, each at its own tilt
          // and a little different in brightness, so the surface breaks into thousands of glints (c2, c5)
          vec3 aw = abs(normalize(vNw));
          vec2 fp = (aw.x > aw.y && aw.x > aw.z) ? vWq.zy : (aw.y > aw.z ? vWq.xz : vWq.xy);
          vec2 fc = fp / ${o.facets.toFixed(3)}; vec2 fid = floor(vec2(fc.x + fc.y, fc.x - fc.y));
          gFac = fract(sin(vec3(dot(fid, vec2(12.99, 78.23)), dot(fid, vec2(39.35, 11.13)), dot(fid, vec2(73.1, 27.9)))) * 43758.55);
          // fade the facets out where one is smaller than ~3 px on screen (no speckle at DPR 1)
          gFacK = 1.0 - smoothstep(0.18, 0.4, length(fwidth(vWq)) / ${o.facets.toFixed(3)});
          gFac = mix(vec3(0.5), gFac, gFacK);
          diffuseColor.rgb *= 0.86 + 0.28 * gFac.z;
        }` : ''}`)
      .replace('#include <normal_fragment_maps>', (m.normalMap ? `{ vec3 mapN = texture2D(normalMap, vNormalMapUv * uRep).xyz * 2.0 - 1.0; mapN.xy *= normalScale; normal = normalize(tbn * mapN); }` : '')
        + (o.facets ? `{ vec3 pw = (gFac - 0.5) * ${(o.facetTilt ?? 0.32).toFixed(2)}; vec3 pv = mat3(viewMatrix) * pw; normal = normalize(normal + pv - dot(pv, normal) * normal); }` : ''))
      .replace('#include <roughnessmap_fragment>', o.data ? `vec4 gDd = texture2D(tGData, vMapUv); float roughnessFactor = roughness * (0.6 + 1.2 * gDd.g);` : `float roughnessFactor = roughness * (0.55 + 1.6 * gT.a);`)
      .replace('#include <aomap_fragment>', `#include <aomap_fragment>
        ${o.sides ? '{ float sw = smoothstep(0.6, 0.9, abs(normalize(vNw).x)); reflectedLight.indirectSpecular *= mix(1.0, ' + o.sides.toFixed(2) + ', sw); }' : ''}
        ${o.hDark ? `{ float hd = mix(1.0, ${o.hDark[2].toFixed(2)}, smoothstep(${o.hDark[0].toFixed(2)}, ${o.hDark[1].toFixed(2)}, vWq.y)); reflectedLight.indirectSpecular *= hd; reflectedLight.indirectDiffuse *= hd; reflectedLight.directSpecular *= hd; reflectedLight.directDiffuse *= hd; }` : ''}
        ${o.ao ? `{ float dd = clamp((${o.ao[0].toFixed(2)} - vWq.z) / ${o.ao[1].toFixed(2)}, 0.0, 1.0); float ao = mix(0.8, ${(o.ao[2] ?? 0.4).toFixed(2)}, dd); reflectedLight.indirectSpecular *= ao; reflectedLight.indirectDiffuse *= ao; reflectedLight.directSpecular *= ao; }` : ''}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        {
          // floodlights from below and from the courtyard (north, +z): brightest low on each surface and on faces
          // turned toward the lamps; uFloodY = (base height, fade height, facing weight)
          float h = clamp((vWq.y - uFloodY.x) / uFloodY.y, 0.0, 1.0);
          float face = 0.45 + 0.55 * clamp(dot(normalize(vNw), normalize(vec3(-0.15, 0.25, 1.0))), 0.0, 1.0);
          float up = mix(1.0, ${(o.upMin ?? 0.55).toFixed(2)}, h);
          totalEmissiveRadiance += uLamp * ${(floodK * 0.7).toFixed(3)} * mix(uGoldFlood * diffuseColor.rgb, vec3(1.2, 0.84, 0.16) * ${o.even ? '0.88' : '(0.6 + 0.55 * gFac.z)'}, ${(o.white ?? 0).toFixed(2)}) * mix(1.0, face, uFloodY.z) * up * (0.55 + 0.7 * pow(gT.r, 3.0));
          ${o.data ? 'totalEmissiveRadiance += uLamp * gDd.r * uGlowCol * 1.4;' : ''}
          ${o.aoE ? `totalEmissiveRadiance *= mix(1.0, vColor.r, ${o.aoE.toFixed(2)});` : ''}
        }`);
  };
  const text = 'irs-gold' + JSON.stringify([o.even, o.facets, o.facets && (o.facetTilt ?? 0.32), !!o.data, o.sides, o.hDark, o.ao, o.upMin ?? 0.55, floodK, o.white ?? 0, o.aoE]);   // all that changes the shader's text: one shader for all with the same
  m.customProgramCacheKey = () => text;
  return m;
}

// Weather on every surface of every scene, without editing a scene: one shared shader chunk added to each lit
// material (MeshStandard / MeshPhysical in full; Lambert gets the colour terms) through onBeforeCompile, the scene's own
// onBeforeCompile still running first. Materials are patched only once the weather first turns non-clear (their shaders made ahead: ahead.js), so a clear
// day costs nothing. The terms:
//  - wetness: darker colour (porous, rough materials darken most), lower roughness, puddles on flat open ground (mirror
//    of the sky with a Fresnel edge, rain rings while it rains), runs and streaks down walls, dry under roofs;
//  - snow cover: white on surfaces that face up, by slope (and by height over a scene's `snowLine`), patchy and thin at
//    first, then deep and smooth; a damp darker rim where it melts at the edges; none under roofs;
//  - frost: a pale rime tint in the cold;
//  - mist: height fog (thick in the low ground, thin above) in drifting banks, after the scene's own fog;
//  - wind sway for plants (cut-out leaf cards, small two-sided instances, materials or objects named like leaf, tree,
//    grass, plant, reed, palm..., or tagged `userData.sway = true`; `false` opts out): a bend with the wind, gusts, flutter;
//  - small plants sink into the snow as it deepens; tree crowns catch it in patches; people and animals stay clear of it;
//  - lamps drawn as points or sprites: dimmer with distance, far ones melting into soft glows in fog;
//  - a scene's own water shader: the air by depth, a grey sky in its mirror.
// The shelter test and the ground height come from the top-down height map (shelter.js).
import { Vector4, Vector3, Matrix4, Color } from 'three';
import { noiseTex } from '../sky/clouds.js';
import { HMAP_GLSL } from './shelter.js';
import { kind } from '../../warm.js';

const SWAY_RE = /leaf|leaves|foliage|tree|grass|plant|reed|bush|shrub|palm|flower|canopy|crop|wheat|saffron|frond|vine|ivy|herb|weed|branch|twig|cypress|poplar|willow|pine|plane-tree|chenar|tamarisk|blade|meadow|rush/i;

export function makeSurfaces(shelterU) {
  const U = {
    uWx: { value: new Vector4() },        // wetness, snow cover, frost, mist
    uWx2: { value: new Vector4() },       // rain, time, mist base height, mist thickness (m)
    uWx3: { value: new Vector4(-1e5, 30, 1, 0) },   // snow line, its blend (m), puddle amount, mist reach (1/m)
    uWxWind: { value: new Vector4(1, 0, 0, 0) },    // wind direction x, z (where it blows TO), unused, level
    uWxCam: { value: new Matrix4() },
    uWxAir: { value: new Vector4(0, 0, 0, -1e5) },   // the air's extinction per scene unit, night 0..1, overcast 0..1, the waterline's height (no weather under it)
    uWxFar: { value: new Vector4(1, 0, 0, 0) },   // the most the air hides however far (1: all), fog 0..1, the way to the bright side of a clouded sky x, z
    uWxSkyT: { value: new Color() }, uWxSnowLit: { value: new Color() }, uWxSkyH: { value: new Color() }, uWxMist: { value: new Color() },
    uWxNoise: { value: noiseTex() },
    ...shelterU,
  };
  const seen = new WeakSet();
  let count = 0;
  const lit = (m) => !m.isRawShaderMaterial && (m.isMeshStandardMaterial || m.isMeshLambertMaterial || m.isMeshPhongMaterial);
  const fogOnly = (m) => ((m.isShaderMaterial && !m.isRawShaderMaterial) || m.isMeshBasicMaterial) && m.fog;
  // a scene's own shader without three's fog (a sea, a river): it gets the air by depth, and a dull sky in its mirror
  const own = (m) => m.isShaderMaterial && !m.isRawShaderMaterial && !m.fog && m.glslVersion == null && m.side !== 1 && m.colorWrite !== false && m.depthTest !== false && /void\s+main/.test(m.vertexShader) && /gl_FragColor/.test(m.fragmentShader);

  const PARS = `
    uniform vec4 uWx, uWx2, uWx3, uWxWind, uWxAir, uWxFar; uniform mat4 uWxCam; uniform vec3 uWxSkyT, uWxSkyH, uWxMist, uWxSnowLit; uniform sampler2D uWxNoise;
    ${HMAP_GLSL}
    // the air's colour as this pass writes it (sRGB on the screen, linear in a mirror's or a bake's texture)
    vec3 wxMistO(){ return linearToOutputTexel(vec4(uWxMist, 1.0)).rgb; }
    // the mist's share a of the air in front: lamps at night still shine through it (in fog only the near ones)
    vec3 wxFog(vec3 c, float a){
      a *= 1.0 - 0.6 * (1.0 - uWxFar.y * smoothstep(0.52, 0.84, a)) * uWxAir.y * smoothstep(0.4, 0.9, max(c.r, max(c.g, c.b)));
      #ifdef WX_ADD
        return c * (1.0 - a);
      #elif defined(WX_PRE)
        return mix(c, wxMistO() * gl_FragColor.a, a);
      #else
        return mix(c, wxMistO(), a);
      #endif
    }
    // the air in front at distance d: it never quite hides the far mountains in falling snow
    float wxAirA(float d){ return min(1.0 - exp(-d * uWxAir.x), uWxFar.x); }
    // snow under a clouded sky, as the screen shows it: the lightest thing in the view, by day and by night, with the
    // soft light and shade of a sky that is brighter on the sun's (or the moon's) side; n: the ground's normal
    vec3 wxSnowSky(vec3 n){
      vec3 m = wxMistO(), c = mix(mix(m, vec3(1.0), 0.72), m * vec3(2.4, 2.5, 2.65) + 0.05, uWxAir.y);
      float sh = clamp(0.97 + 0.36 * dot(n.xz, uWxFar.zw) - 0.24 * (1.0 - n.y), 0.7, 1.05);
      return c * mix(vec3(0.9, 0.96, 1.06), vec3(1.0), smoothstep(0.7, 0.95, sh)) * sh;
    }
    // under a grey sky nothing on water shines brighter than the sky (the colour kept); lamps' warm light at night does
    vec3 wxCap(vec3 c, float k){
      float l = dot(c, vec3(0.3, 0.55, 0.15)), m = dot(wxMistO(), vec3(0.3, 0.55, 0.15)) * k;
      float lamp = uWxAir.y * smoothstep(1.15, 1.6, c.r / max(c.b, 1e-3));
      float x = l > m * 0.7 ? (m * 0.7 + m * 0.3 * (1.0 - exp((m * 0.7 - l) / (m * 0.3 + 1e-4)))) / max(l, 1e-4) : 1.0;
      return c * mix(x, 1.0, lamp);
    }
    float wxN(vec2 p){ return texture(uWxNoise, p).r; }
    vec2 wxHash(vec2 p){ p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3))); return fract(sin(p) * 43758.5453); }
    // rings from raindrops on standing water: a slope (dx, dz) to tilt the normal
    vec2 wxRipple(vec2 p, float t){
      vec2 s = vec2(0.0);
      for (int k = 0; k < 2; k++) {
        vec2 q = p * (k == 0 ? 2.2 : 3.1) + float(k) * 7.3, c = floor(q), f = fract(q);
        for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
          vec2 o = vec2(float(i), float(j)), h = wxHash(c + o);
          float ph = fract(t * (0.8 + 0.4 * h.x) + h.y);
          vec2 d = o + h - f; float r = length(d);
          float ring = ph * 1.1, w = r - ring;
          float a = (1.0 - ph) * (1.0 - ph) * exp(-w * w * 260.0) * sin(w * 90.0);
          s += a * (r > 1e-4 ? d / r : vec2(0.0));
        }
      }
      return s * 0.35;
    }`;

  const FRAG_GEO = `
    #include <normal_fragment_begin>
    vec3 wxGeoN = normal;
    vec3 wxP = (uWxCam * vec4(-vViewPosition, 1.0)).xyz;
    vec3 wxNw = normalize((uWxCam * vec4(wxGeoN, 0.0)).xyz);`;

  const FRAG_SURF = `
    #include <normal_fragment_maps>
    vec3 wxRefl = vec3(0.0); vec3 wxSnowN = wxNw; float wxGloss = 0.0, wxSnow = 0.0, wxWet = 0.0;
    #if defined(WX_BLADE) || defined(WX_LEAF)
    // blades and leaves in the rain: only darker and a little shinier (thousands of thin pieces, many layers: keep it short)
    if (uWx.y <= 0.001 && uWx.z <= 0.001) {
      #ifdef STANDARD
        diffuseColor.rgb *= 1.0 - uWx.x * mix(0.1, 0.42, roughnessFactor);
        roughnessFactor = mix(roughnessFactor, min(roughnessFactor, 0.42), uWx.x * 0.9);
      #else
        diffuseColor.rgb *= 1.0 - uWx.x * 0.37;
      #endif
      wxWet = uWx.x;
    } else
    #endif
    if (uWx.x > 0.001 || uWx.y > 0.001 || uWx.z > 0.001) {
      vec3 upV = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
      #ifdef WX_BLADE
        float open = step(uWxAir.w, wxP.y);   // a meadow has no roof
      #else
        float open = openSky(wxP + wxNw * 0.25, clamp(wxNw.y, 0.0, 1.0)) * step(uWxAir.w, wxP.y);
      #endif
      float wfar = smoothstep(25.0, 160.0, length(vViewPosition));   // fine noise fades out with distance (no dotted hills)
      float n1 = 0.5, n2 = 0.5, n3 = 0.5;   // (each noise read only where something uses it: grass is drawn many layers deep)
      #if defined(WX_SMALL) || defined(WX_LEAF)
        if (uWx.y > 0.001) n2 = wxN(wxP.xz * 0.21 + 0.37);
      #else
        n1 = wxN(wxP.xz * 0.045); n2 = mix(wxN(wxP.xz * 0.21 + 0.37), 0.5, wfar * 0.7); if (uWx.y > 0.001 || uWx.z > 0.001) n3 = mix(wxN(wxP.xz * 1.17 + 0.71), 0.5, wfar);
      #endif
      float up = wxNw.y;
      #ifdef WX_SMALL
        up = max(up, 0.62);   // grass, flowers, small plants: snow and wet settle on the blades as a whole
      #endif
      #ifdef STANDARD
        float r0 = roughnessFactor;
      #else
        float r0 = 0.85;
      #endif
      float glossy = smoothstep(0.16, 0.08, r0);   // water and glass: already wet-looking, no darkening
      wxGloss = glossy * smoothstep(0.93, 0.985, up);
      // ---- wetness
      float wet = uWx.x * mix(0.12, 1.0, open);
      float wall = 1.0 - smoothstep(0.3, 0.7, abs(up));
      #if defined(WX_SMALL) || defined(WX_LEAF)
        // plants only darken and shine a little: no runs, no puddles, no mirror
        float w = wet; diffuseColor.rgb *= mix(1.0, mix(0.9, 0.58, r0), w); vec3 c0 = diffuseColor.rgb;
        #ifdef STANDARD
          roughnessFactor = mix(roughnessFactor, min(roughnessFactor, 0.42), w * 0.9);
        #endif
        wxWet = w; wxGloss = 0.0;
      #else
      float runs = wall > 0.0 ? smoothstep(0.38, 0.82, wxN(vec2(dot(wxP.xz, vec2(0.71, 0.71)) * 2.3 + wxP.x * 0.2, wxP.y * 0.05))) : 1.0;
      float w = mix(wet, wet * mix(0.45, 1.0, runs), wall) * (up < -0.3 ? 0.3 : 1.0) * (1.0 - glossy);
      #ifdef WX_SKIP
        w *= 0.35;   // people and animals: a little damp, no more
      #endif
      diffuseColor.rgb *= mix(1.0, mix(0.9, 0.58, r0), w);
      float flatG = smoothstep(0.93, 0.985, up);
      float pk = uWx3.z * smoothstep(0.35, 0.85, uWx.x);
      vec3 c0 = diffuseColor.rgb;
      float veg = smoothstep(0.02, 0.08, c0.g - max(c0.r, c0.b) * 0.92);   // grass and leaves hold no standing water
      float pud = smoothstep(0.975, 0.995, up) * open * (1.0 - veg) * smoothstep(0.8 - 0.14 * pk, 0.88 - 0.14 * pk, n1 * 0.75 + n2 * 0.25) * step(0.01, pk) * (1.0 - smoothstep(60.0, 220.0, length(vViewPosition)));
      #ifdef WX_SKIP
        pud = 0.0;
      #endif
      #ifdef STANDARD
        roughnessFactor = mix(roughnessFactor, min(roughnessFactor, mix(0.42, 0.22, wall)), w * 0.9);
        roughnessFactor = mix(roughnessFactor, 0.04, pud);
      #endif
      diffuseColor.rgb *= mix(1.0, 0.7, pud); wxWet = max(w, pud) * (1.0 - wall);
      vec3 nW = normalize(mix(normal, upV, pud));
      float water = max(pud, glossy * flatG);
      if (water > 0.01 && uWx2.x > 0.01) {
        vec2 rs = wxRipple(wxP.xz, uWx2.y) * min(1.0, uWx2.x * 1.6) * water;
        nW = normalize(nW + (viewMatrix * vec4(rs.x, 0.0, rs.y, 0.0)).xyz);
      }
      normal = nW;
      // the sky in the wet: a cheap mirror of the sky's colours, strongest at a grazing view (Fresnel)
      if (pud > 0.001 || w * (1.0 - wall) > 0.05) {
      vec3 Vw = normalize(wxP - cameraPosition), Nw = normalize((uWxCam * vec4(normal, 0.0)).xyz), Rw = reflect(Vw, Nw);
      float fr = 0.02 + 0.98 * pow(1.0 - clamp(dot(-Vw, Nw), 0.0, 1.0), 5.0);
      vec3 sk = mix(uWxSkyH, uWxSkyT, smoothstep(0.0, 0.45, Rw.y));
      wxRefl = sk * fr * (pud * 0.75 + w * 0.05 * (1.0 - wall)) * open * (1.0 - glossy); }
      #endif
      // ---- snow
      #ifndef WX_SKIP
      if (uWx.y > 0.001) {
        float hk = uWx3.x < -1e4 ? 1.0 : smoothstep(uWx3.x - uWx3.y, uWx3.x + uWx3.y, wxP.y);
        float d = uWx.y * hk * open;
        float s = smoothstep(0.25, 0.75, up);
        // (the last factor: none on walls, however uneven or leaning)
        float amt = smoothstep(1.02 - d * 1.3, 1.22 - d * 1.3, s * 0.72 + (n2 * 0.6 + n3 * 0.4) * 0.5) * smoothstep(0.24, 0.5, up);
        // tree crowns: snow caught on the leaves in patches, the dark of the crown showing between and under them
        #if defined(WX_LEAF)
          float crown = 1.0; up = max(abs(up), 0.4);
          d = uWx.y * hk * step(uWxAir.w, wxP.y) * mix(0.25, 1.0, smoothstep(-7.0, -0.5, wxP.y - topAt(wxP.xz)));   // (the leaves above are no roof)
        #elif defined(WX_INST) && !defined(WX_SMALL)
          float cm = max(max(c0.r, c0.g), 0.004);   // green, olive or the brown of autumn leaves; not grey rock, not pale brick
          float crown = max(smoothstep(0.0, 0.1, (c0.g - max(c0.r * 0.94, c0.b)) / cm), smoothstep(0.62, 0.74, c0.g / cm) * smoothstep(0.86, 0.7, c0.b / cm) * smoothstep(0.32, 0.2, cm));
        #else
          float crown = 0.0;
        #endif
        if (crown > 0.0) {
          float cl = dot(c0, vec3(0.3, 0.55, 0.15));
          float cn = wxN(wxP.xz * 0.31 + wxP.y * 0.23) * 0.5 + wxN(wxP.xz * 0.93 - wxP.y * 0.61) * 0.5;
          float ca = min(1.0, d * 1.1) * smoothstep(0.35, 0.95, max(up, 0.15) * 0.62 + cn * 0.75) * (0.45 + 0.55 * smoothstep(0.004, 0.05, cl)) * 0.85;
          amt = mix(amt, ca, crown);
        }
        float rim = smoothstep(0.0, 0.2, amt) * (1.0 - smoothstep(0.2, 0.55, amt)) * (1.0 - d * 0.6) * (1.0 - crown);
        diffuseColor.rgb *= 1.0 - 0.3 * rim;
        // in the sun a little darker than under a grey sky, so its light and shade do not burn out
        vec3 snowC = mix(vec3(0.68, 0.71, 0.76), vec3(0.88, 0.9, 0.94), uWxAir.z) * (0.88 + 0.12 * n3) * (0.94 + 0.12 * n2);
        diffuseColor.rgb = mix(diffuseColor.rgb, snowC, amt);
        #ifdef STANDARD
          roughnessFactor = mix(roughnessFactor, 0.78, amt); metalnessFactor *= 1.0 - amt;
          roughnessFactor = mix(roughnessFactor, 0.35, rim);
        #endif
        wxSnowN = normalize(mix((uWxCam * vec4(normal, 0.0)).xyz, wxNw, 0.65));
        normal = normalize(mix(normal, upV, amt * 0.3 * (1.0 - crown)));
        wxRefl = wxRefl * (1.0 - amt) + snowC * amt * 0.14 * uWxAir.z * (1.0 - uWxAir.y) + uWxMist * amt * uWxAir.y; wxSnow = amt;   // (a grey sky lights snow from all round)
      }
      // ---- frost: a pale rime, more on what faces the open sky
      if (uWx.z > 0.001) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.78, 0.82, 0.87), uWx.z * 0.32 * smoothstep(0.35, 0.8, n3 * 0.7 + max(up, 0.0) * 0.5) * open);
      #endif
    }`;

  const FRAG_LIGHT = `
    #include <lights_fragment_end>
    totalEmissiveRadiance += wxRefl;
    #ifdef STANDARD
    if (wxWet > 0.01) { float wl = dot(reflectedLight.directSpecular, vec3(0.3, 0.55, 0.15)), wm = mix(0.3, 0.03, uWxAir.z) * mix(1.0, 0.25, uWxAir.y);
      float lamp = uWxAir.y * smoothstep(1.15, 1.6, reflectedLight.directSpecular.r / max(reflectedLight.directSpecular.b, 1e-4));
      reflectedLight.directSpecular *= mix(1.0, wm / (wm + wl), wxWet * (1.0 - lamp)); }
    #endif
    // snow never burns out: its brightest light is eased under white, so its shape still shows
    if (wxSnow > 0.01) { float sl = dot(reflectedLight.directDiffuse + reflectedLight.indirectDiffuse, vec3(0.3, 0.55, 0.15));
      float sk = sl > 0.5 ? (0.5 + 0.38 * (1.0 - exp((0.5 - sl) / 0.38))) / sl : 1.0; sk = mix(1.0, sk, wxSnow);
      reflectedLight.directDiffuse *= sk; reflectedLight.indirectDiffuse *= sk; }`;

  // the weather's own air, after everything (so it works where a scene replaced three's fog with its own haze):
  // fog, rain, snow and dust thin the view by distance; mist lies in the low ground in drifting banks
  const FRAG_MIST = `
    #ifdef WX_LITE
      // a material whose shader the scene rewrote (no geometry hooks): snow settles as a tint, no wetness
      vec3 wxP = (uWxCam * vec4(-vViewPosition, 1.0)).xyz;
      vec3 wxFn = normalize(cross(dFdx(wxP), dFdy(wxP)));   // the face's own slope, from the screen
      float wxUpL = abs(wxFn.y);
      #ifdef WX_SMALL
        wxUpL = max(wxUpL, 0.62);
      #endif
      float wxL0 = dot(gl_FragColor.rgb, vec3(0.3, 0.55, 0.15)), wxLs = dot(uWxSnowLit, vec3(0.3, 0.55, 0.15));
      vec3 wxSnowC = uWxSnowLit * clamp(wxL0 / (wxLs * 0.42 + 1e-4), 0.4, 1.15);   // keeps the light and shade already on it
      #ifndef WX_SKIP
      if (uWx.y > 0.001) gl_FragColor.rgb = mix(gl_FragColor.rgb, wxSnowC, smoothstep(0.03, 0.6, uWx.y) * smoothstep(0.35, 0.75, wxUpL) * openSky(wxP + vec3(0.0, 0.3, 0.0), wxUpL) * (0.78 + 0.22 * wxN(wxP.xz * 1.3)) * step(uWxAir.w, wxP.y));
      #endif
    #else
      // snow under cloud: lit by the whole sky (lamps on it at night stay)
      if (wxSnow > 0.01 && uWxAir.z > 0.01) { vec3 ss = wxSnowSky(wxSnowN);
        gl_FragColor.rgb = mix(gl_FragColor.rgb, mix(ss, max(ss, gl_FragColor.rgb), uWxAir.y), wxSnow * wxSnow * 0.9 * smoothstep(0.05, 0.6, uWxAir.z)); }
      // flat glossy water under a grey sky: no sun glitter brighter than the sky it mirrors
      if (uWxAir.z > 0.01 && wxGloss > 0.01) gl_FragColor.rgb = mix(gl_FragColor.rgb, wxCap(gl_FragColor.rgb, 0.9), smoothstep(0.03, 0.5, uWxAir.z) * wxGloss);
    #endif
    if (wxP.y < uWxAir.w) { } else {
    if (uWxAir.x > 1e-5) gl_FragColor.rgb = wxFog(gl_FragColor.rgb, wxAirA(length(vViewPosition)));
    if (uWx.w > 0.001) {
      float wd = length(vViewPosition);
      float hf = exp(-max(wxP.y - uWx2.z, 0.0) / max(uWx2.w, 1.0));
      vec2 drift = uWxWind.xy * uWx2.y * (0.4 + 3.0 * uWxWind.w);
      #if defined(WX_SMALL) || defined(WX_LEAF)
        float bank = 0.72;
      #else
      float bank = 0.45 + 1.1 * wxN(wxP.xz * 0.0035 - drift * 0.0035) * wxN(wxP.xz * 0.011 + 0.5 - drift * 0.011);
      #endif
      float m = uWx.w * (1.0 - exp(-wd * uWx3.w)) * hf * bank;
      gl_FragColor.rgb = wxFog(gl_FragColor.rgb, clamp(m, 0.0, 0.8));
    } }
    #include <dithering_fragment>`;

  // only the mist, by distance, for a scene's own shader materials (water, terrain) that use three's fog
  const FRAG_MIST_FLAT = `
    #include <fog_fragment>
    #ifdef USE_FOG
      if (uWxAir.x > 1e-5) gl_FragColor.rgb = wxFog(gl_FragColor.rgb, wxAirA(vFogDepth));
      if (uWx.w > 0.001) gl_FragColor.rgb = wxFog(gl_FragColor.rgb, clamp(uWx.w * (1.0 - exp(-vFogDepth * uWx3.w)) * 0.6, 0.0, 0.9));
    #endif`;

  // a scene's own water: a grey sky in it (duller, no glitter brighter than the sky), then the air by depth
  const FRAG_OWN = `
    #ifndef WX_ADD
    { float wl = dot(gl_FragColor.rgb, vec3(0.3, 0.55, 0.15));
      float lamp = uWxAir.y * smoothstep(1.15, 1.6, gl_FragColor.r / max(gl_FragColor.b, 1e-3));
      vec3 wg = mix(gl_FragColor.rgb, wl * vec3(0.9, 1.0, 1.1), 0.75 * (1.0 - lamp));
      gl_FragColor.rgb = mix(gl_FragColor.rgb, wxCap(wg, 0.8), smoothstep(0.03, 0.5, uWxAir.z) * wxDull); }
    #endif
    if (uWxAir.x > 1e-5) gl_FragColor.rgb = wxFog(gl_FragColor.rgb, wxAirA(vWxD));
    if (uWx.w > 0.001) gl_FragColor.rgb = wxFog(gl_FragColor.rgb, clamp(uWx.w * (1.0 - exp(-vWxD * uWx3.w)) * 0.6, 0.0, 0.9));
  `;

  // lamps and their halos drawn as points or sprites: the air dims them with distance (less than it hides the walls: the
  // fog round a lamp lights up), and in fog a far lamp's sharp point melts into a wider, softer glow
  const VERT_GLOW = `
    vWxD = gl_Position.w;
    #if defined(WX_ADD) && defined(WX_POINT)
      gl_PointSize *= 1.0 + 1.2 * uWxFar.y * smoothstep(0.4, 2.0, vWxD * uWxAir.x);
    #endif
  `;
  const FRAG_GLOW = `
    { float wt = vWxD * uWxAir.x + uWx.w * 0.4 * (1.0 - exp(-vWxD * uWx3.w));
    #ifdef WX_ADD
      float ws = uWxFar.y * smoothstep(0.4, 2.0, wt), wl = max(gl_FragColor.r, max(gl_FragColor.g, gl_FragColor.b));
      gl_FragColor.rgb *= exp(-0.62 * wt) * (1.0 - 0.9 * uWxFar.y * smoothstep(1.5, 2.8, wt)) / (1.0 + 3.0 * ws * wl);
    #else
      gl_FragColor.rgb = wxFog(gl_FragColor.rgb, 1.0 - exp(-wt));
    #endif
    }
  `;

  // plants bend with the wind; small plants (and a little of the stones among them) sink into the snow as it deepens
  const VERT = `#include <begin_vertex>
    #if defined(WX_SWAY) || defined(WX_BURY)
    if (uWxWind.w > 0.001 || uWx.y > 0.001) {
      mat3 wxM = mat3(modelMatrix);
      vec4 wxB = vec4(0.0, 0.0, 0.0, 1.0);
      #ifdef USE_INSTANCING
        wxM = wxM * mat3(instanceMatrix); wxB = instanceMatrix * wxB;
      #endif
      wxB = modelMatrix * wxB;
      float hh = clamp((wxM * transformed).y, 0.0, 6.0);
      vec3 off = vec3(0.0);
      #ifdef WX_SWAY
        float ph = dot(wxB.xz, vec2(0.13, 0.17));
        float g = uWxWind.w, t = uWx2.y;
        float gust = 0.55 + 0.45 * sin(t * 0.8 + ph * 0.3) * sin(t * 0.33 + ph * 0.7);
        float flut = sin(t * (2.2 + 4.0 * g) + ph * 5.0 + hh * 1.7) * (0.15 + 0.2 * g);
        off = vec3(uWxWind.x, 0.0, uWxWind.y) * hh * (0.012 + 0.11 * g * g) * (gust + flut);
        off.y = -0.35 * length(off) * clamp(hh / 3.0, 0.0, 1.0);
      #endif
      #ifdef WX_BURY
        float hk = uWx3.x < -1e4 ? 1.0 : smoothstep(uWx3.x - uWx3.y, uWx3.x + uWx3.y, wxB.y);
        float bk = WX_BURY * smoothstep(0.15, 0.65, uWx.y) * hk;
        #ifdef WX_BLADE
          transformed *= 1.0 - bk;   // (a flower's head may be an instance of its own, up on its stem)
          off *= 1.0 - bk;
        #else
          off.y -= hh * bk;
        #endif
      #endif
      transformed += (off * wxM) / max(vec3(dot(wxM[0], wxM[0]), dot(wxM[1], wxM[1]), dot(wxM[2], wxM[2])), vec3(1e-9));   // the inverse of a turn and a scale
    }
    #endif`;

  function swayOf(o, m) {
    const f = o.userData?.sway ?? m.userData?.sway;
    if (f === false) return false;
    if (f === true) return true;
    return SWAY_RE.test(m.name || '') || SWAY_RE.test(o.name || '') || SWAY_RE.test(o.parent?.name || '');
  }

  // many small instances (grass, flowers, pebbles, small plants): treated as a cover that snow settles on
  function smallOf(o) { if (!o.isInstancedMesh || o.count < 100) return false; o.geometry.boundingSphere || o.geometry.computeBoundingSphere(); const a = o.instanceMatrix.array; let k = 0; for (let i = 0; i < Math.min(o.count, 40) * 16; i += 16) k = Math.max(k, Math.hypot(a[i + 4], a[i + 5], a[i + 6]));   // the instances' own scale: a unit crown grown to 6 m is a tree
    return (o.geometry.boundingSphere?.radius ?? 9) * (k || 1) < 2.5; }
  const inst = (o) => o.isInstancedMesh && o.count > 1;
  // cut-out leaf cards (two-sided, alpha-tested) and two-sided small instances (grass, flowers) are plants, named or not
  const leafy = (o, m) => m.side === 2 && m.alphaTest > 0 && (inst(o) || SWAY_RE.test(m.name || '') || SWAY_RE.test(o.name || ''));
  // what the weather adds to material m, as object o draws it: null (nothing), or { edit(shader), tag for the program's key }
  function specOf(o, m, skip) {
    const glow = (o.isPoints || o.isSprite) && !m.isRawShaderMaterial && m.glslVersion == null, full = !glow && lit(m), flat = !glow && !full && fogOnly(m), sea = !glow && !full && !flat && own(m);
    if (!full && !flat && !sea && !glow) return null;
    const leaf = !skip && leafy(o, m), small = !skip && !leaf && smallOf(o), blade = small && m.side === 2;
    const sway = !skip && full && (o.userData?.sway ?? m.userData?.sway) !== false && (swayOf(o, m) || leaf || blade);
    const defs = [o.isPoints && 'WX_POINT', skip && 'WX_SKIP', small && 'WX_SMALL', blade && 'WX_BLADE', leaf && 'WX_LEAF', o.isInstancedMesh && 'WX_INST', m.blending === 2 && 'WX_ADD', m.blending === 5 && m.blendSrc === 201 && 'WX_PRE'].filter(Boolean);
    const vdefs = [sway && 'WX_SWAY', blade && 'WX_BLADE', small && `WX_BURY ${blade ? '0.97' : '0.3'}`].filter(Boolean);
    const tag = `|wx${full ? '' : glow ? '-p' : sea ? '-o' : '-f'}|${defs}|${vdefs}`;
    return { tag, edit(sh) {
      let f = sh.fragmentShader, v = sh.vertexShader;
      const def = (l) => l.map((d) => `#define ${d}\n`).join('');
      if (full) {
        if (!f.includes('#include <dithering_fragment>')) return;   // (vViewPosition: declared by the lit chunks)
        if (f.includes('#include <normal_fragment_maps>') && f.includes('#include <normal_fragment_begin>') && f.includes('#include <lights_fragment_end>'))
          f = f.replace('#include <normal_fragment_begin>', FRAG_GEO).replace('#include <normal_fragment_maps>', FRAG_SURF).replace('#include <lights_fragment_end>', FRAG_LIGHT);
        else if (/vec3 normal\s*=/.test(f) && f.includes('#include <normal_fragment_maps>') && f.includes('#include <lights_fragment_end>'))   // the scene makes the normal itself (tree crowns)
          f = f.replace('#include <normal_fragment_maps>', FRAG_GEO.replace('#include <normal_fragment_begin>', '') + FRAG_SURF).replace('#include <lights_fragment_end>', FRAG_LIGHT);
        else f = '#define WX_LITE\n' + f;
        f = f.replace('#include <dithering_fragment>', FRAG_MIST);
        if (vdefs.length && v.includes('#include <begin_vertex>')) v = def(vdefs) + 'uniform vec4 uWx, uWx2, uWx3, uWxWind;\n' + v.replace('#include <begin_vertex>', VERT);
      } else if (glow) {
        const e1 = f.lastIndexOf('}'), e2 = v.lastIndexOf('}'); if (e1 < 0 || e2 < 0) return;
        f = f.slice(0, e1) + FRAG_GLOW + f.slice(e1);
        v = def(defs) + 'varying float vWxD; uniform vec4 uWxAir, uWxFar;\n' + v.slice(0, e2) + VERT_GLOW + v.slice(e2);
      } else if (sea) {
        const e1 = f.lastIndexOf('}'), e2 = v.lastIndexOf('}'); if (e1 < 0 || e2 < 0) return;
        f = f.slice(0, e1) + FRAG_OWN.replace('wxDull', m.transparent && !m.depthWrite ? '0.0' : '1.0') + f.slice(e1);
        v = 'varying float vWxD;\n' + v.slice(0, e2) + '\n vWxD = gl_Position.w;\n' + v.slice(e2);
      } else if (f.includes('#include <fog_fragment>')) f = f.replace('#include <fog_fragment>', FRAG_MIST_FLAT);
      else {
        // the scene replaced three's fog (its own haze): the weather's air goes at the very end of main()
        if (!f.includes('fog_pars_fragment')) return;
        const end = f.lastIndexOf('}'); if (end < 0) return;
        f = f.slice(0, end) + FRAG_MIST_FLAT.replace('#include <fog_fragment>', '') + '\n' + f.slice(end);
      }
      const pars = sea || glow ? 'varying float vWxD;\n' + PARS : PARS;
      f = def(defs) + (f.includes('#include <common>') ? f.replace('#include <common>', '#include <common>\n' + pars) : pars + f);
      Object.assign(sh.uniforms, U);
      sh.fragmentShader = f; sh.vertexShader = v;
    } };
  }
  // the additions put on `to`: the material m itself, or a stand-in for it (ahead.js; `live`: the uniforms m is drawn with now)
  function put(to, m, spec, live) {
    const prev = m.onBeforeCompile, key = m.customProgramCacheKey();
    to.onBeforeCompile = function (sh, r) { const u = live?.(); if (u) sh.uniforms = u; prev.call(this, sh, r); spec.edit(sh); };
    to.customProgramCacheKey = () => key + spec.tag;
  }
  // The changed shader costs the card nearly as much on a dry day as in the rain (on a phone the opening view fell from 28 to 13 pictures a second for the rest of
  // the visit, 27 Dec 2026): so once it is fair again each material gets its own shader back (wear(false)), and the weather's when it turns again. three.js keeps
  // both, nothing is compiled; a material whose own was never made (the page opened in the rain) stays as it is.
  const worn = [];   // [material (weakly), { on, tag }]
  let next = 0, last = true;
  function patch(m, spec) {
    const s = { on: true, tag: spec.tag }, prev = m.onBeforeCompile, key = m.customProgramCacheKey();
    m.onBeforeCompile = function (sh, r) { prev.call(this, sh, r); if (s.on) spec.edit(sh); };
    m.customProgramCacheKey = () => (s.on ? key + spec.tag : key);
    m.needsUpdate = true; count++; worn.push([new WeakRef(m), s]);
  }
  // on: the weather's shaders, or the materials' own; `n` of them now, true when all are so. props: three.js' record of a material (renderer.properties.get)
  function wear(on, n, props) {
    if (on !== last) { last = on; next = 0; }
    for (; next < worn.length && n > 0; next++) {
      const [w, s] = worn[next], m = w.deref(); if (!m) { worn.splice(next--, 1); continue; } if (s.on === on) continue;
      const P = props(m), K = [...(P.programs?.keys() || [])].map(String);
      if (!on && !K.every((k) => !k.endsWith(s.tag) || K.includes(k.slice(0, -s.tag.length)))) continue;
      if (on && P.uniforms) Object.assign(P.uniforms, U);   // (one of its own shaders may have been made meanwhile, with uniforms of its own)
      s.on = on; m.needsUpdate = true; n--;
    }
    return next >= worn.length;
  }
  // people, animals, birds and fish never turn white: by the shared libraries' group names, or `userData.noSnow = true`
  const ALIVE = /people|person|visitor|pilgrim|crowd|worshipp|bird|pigeon|flock|fish|sheep|goat|horse|camel|cattle|\bcows?\b|\bdogs?\b/i;
  function walk(o, skip, noOwn, found, shown = true) {   // shown: nothing over it is hidden
    shown = shown && o.visible;
    if (o.userData?.noShelter) return;   // the weather's own things
    skip = skip || o.userData?.noSnow === true || ALIVE.test(o.name || '');
    if (o.material && (o.isMesh || ((o.isPoints || o.isSprite) && !noOwn)) && o.renderOrder > -5) for (const m of [].concat(o.material)) {
      if (!m) continue; const j = found.get(m); if (!j && (seen.has(m) || (noOwn && own(m)))) continue;
      if (j) { if (!j.spec) continue; const k = kind(o), at = j.kinds.get(k); if (!at) { j.kinds.set(k, { n: j.on.length, shown }); j.on.push(o); } else if (shown && !at.shown) { j.on[at.n] = o; at.shown = true; } continue; }   // (rather one that is shown)
      seen.add(m); found.set(m, { m, on: [o], kinds: new Map([[kind(o), { n: 0, shown }]]), spec: specOf(o, m, skip || m.userData?.noSnow === true || !!m.userData?.uniforms?.uFill) });
    }
    for (const c of o.children) walk(c, skip, noOwn, found, shown);
  }
  return {
    U,
    get count() { return count; },
    put, patch, wear,
    // the materials under `root` that the weather is to change and has not: [{ m, spec, on: objects, one for each way it is drawn }]
    // noOwn: leave the scene's own water shaders alone (a view from under the water)
    find(root, noOwn) { const found = new Map(); walk(root, false, noOwn, found); return [...found.values()].filter((j) => j.spec); },
    scan(root, noOwn) { for (const j of this.find(root, noOwn)) patch(j.m, j.spec); },   // and changed at once: their shaders are made in the next drawing
  };
}

// Persepolis (Takht-e Jamshid), Marvdasht, Fars: the Achaemenid terrace under Kuh-e Rahmat, laid out on its real plan
// (world +x is south, -z east). We stand at the terrace's north-west corner, by the top of the great stair, and look
// south-east: in front the Gate of All Nations (the west door's two bulls carved from their piers, the hall's columns,
// the east door's winged bull-men beyond), the visitors' boardwalk leading to it; to the right, 62 m south, the
// Apadana on its platform with the thirteen columns that still stand; east of the court the doorways of the
// hundred-column hall; behind them all the bare mountain with the royal tombs cut in its slope. Honey-grey limestone
// in hard desert sun by day; by night dark ground and stone under sodium floodlights, as at the real site.
import {
  Vector3, Vector2, Color, Object3D, Group, Mesh, InstancedMesh, InstancedBufferAttribute, PlaneGeometry, BufferGeometry, Float32BufferAttribute, LatheGeometry, IcosahedronGeometry,
  MeshStandardMaterial, MeshBasicMaterial, PointsMaterial, Points, AdditiveBlending, CanvasTexture, DirectionalLight, FogExp2, PCFShadowMap, BoxGeometry, DoubleSide, MathUtils, Shape, ExtrudeGeometry, RepeatWrapping,
} from 'three';
import { ashlarTex, tombTex, texFrom, limestone, masonry, groundTex, shaftTex, processionTex, stairTex, jambTex, plantTex, tnoise, tfbm } from './persepolis/ptex.js';
import { COL, DRUMS, columnBase, columnShaft, columnCapital, columnCapitalLow, bulls, gatePier, doorway, merlon, merge, mergeC, box, boxMap, erode, clean, cyl, rbox } from './persepolis/parts.js';


function build(ctx) {
  const times = {}, T = (k, f) => { const a = performance.now(), r = f(); times[k] = Math.round(performance.now() - a); return r; }, t0 = performance.now();
  const { scene, renderer, rng, lights } = ctx;
  const R = rng(1971);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.shadowMap.autoUpdate = false;
  scene.fog = new FogExp2(ctx.col.sky3.clone(), 0.0011);

  // ------------------------------------------------------------------ materials
  // Floodlights at the feet of the ruins: diffuse light from points near the ground, thrown mostly upward. To keep
  // the night cheap each surface only looks at the lamps that can reach it: every column its own lamp (an instance
  // attribute), the court and the gate a list of six, the far palace doorways a list of two.
  const lampU = { lampK: { value: 0 }, lampCol: { value: new Color(1.0, 0.5, 0.2) }, lampUp: { value: new Vector3(0, 1, 0) }, patN: { value: null }, stoneTone: { value: new Color(0.86, 0.8, 0.7) } };
  const group = (n) => ({ n, world: [], view: Array.from({ length: n }, () => new Vector3(0, -1e4, 0)) });
  const lampsA = group(6), lampsB = group(2);
  const LAMP_FN = `uniform float lampK; uniform vec3 lampCol; uniform vec3 lampUp;
    // k2: how fast the light falls off; beam 1: a narrow upward floodlight (the columns), 0: a wide lamp in a pool
    vec3 lampAt(vec3 lp, vec3 P, vec3 N, float k2, float beam) {
      vec3 L = lp - P; float d2 = dot(L, L); L *= inversesqrt(d2);
      float c = dot(-L, lampUp), up = mix(0.12 + 0.88 * smoothstep(0.0, 0.85, c), smoothstep(0.55, 0.97, c), beam);
      return vec3(max(dot(N, L), 0.0) * up / (1.0 + d2 * k2 + d2 * d2 * k2 * k2 * 0.15));
    }`;
  // Every stone also takes the site's patina by its place in the world, so a pier, the beast carved from it and the
  // column beside it weather alike: honey-orange where the crust has flaked, grey crust, dark run-off down the faces.
  const lit = (m, mode = 'A') => {
    const prev = m.onBeforeCompile, grp = mode === 'B' ? lampsB : lampsA, patina = mode !== 'pers-grass', gnd = mode === 'ground', key = 'pers-' + mode;
    if (mode === 'ground') mode = 'A';
    m.onBeforeCompile = (sh, r) => {
      if (prev) prev(sh, r);
      Object.assign(sh.uniforms, lampU);
      if (patina) {
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPw;')
          .replace('#include <project_vertex>', `#include <project_vertex>
          { vec4 w4 = vec4(transformed, 1.0);
          #ifdef USE_INSTANCING
            w4 = instanceMatrix * w4;
          #endif
            vPw = (modelMatrix * w4).xyz; }`);
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vPw; uniform sampler2D patN; uniform vec3 stoneTone;')
          .replace('#include <color_fragment>', gnd ? `#include <color_fragment>
          { float g1 = texture2D(patN, vPw.xz * 0.011).r, g2 = texture2D(patN, vPw.xz * 0.083 + 0.21).r, g3 = texture2D(patN, vPw.xz * 0.9).r;
            vec3 c = diffuseColor.rgb * (0.78 + 0.4 * g1) * (0.88 + 0.24 * g2) * (0.86 + 0.28 * g3);
            diffuseColor.rgb = mix(c, c * vec3(0.9, 0.93, 0.98), smoothstep(0.45, 0.7, g2)); }` : `#include <color_fragment>
          { float d1 = vPw.x + vPw.z * 0.7, p1 = texture2D(patN, vec2(d1 * 0.031 + vPw.y * 0.047, vPw.z * 0.043 - vPw.y * 0.021)).r;
            float p2 = texture2D(patN, vec2(d1 * 0.17, vPw.y * 0.21 + vPw.z * 0.09) + 0.37).r;
            float p3 = texture2D(patN, vec2(d1 * 0.55 + vPw.z * 0.3, vPw.y * 0.035)).r;
            float honey = smoothstep(0.47, 0.66, p1 * 0.65 + p2 * 0.35), crust = smoothstep(0.55, 0.36, p2 * 0.6 + p1 * 0.4) * (1.0 - honey);
            vec3 tn = mix(vec3(1.0), vec3(1.07, 0.84, 0.6), honey * 0.8);
            tn = mix(tn, vec3(0.7, 0.71, 0.74), crust * 0.6);
            tn *= 1.0 - 0.3 * smoothstep(0.52, 0.8, p3) * (0.4 + 0.6 * p2);
            diffuseColor.rgb *= tn * stoneTone; }`);
      }
      let decl = LAMP_FN, body;
      if (mode === 'inst') {
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aLamp; varying vec3 vLamp;')
          .replace('#include <project_vertex>', '#include <project_vertex>\nvLamp = (viewMatrix * vec4(aLamp, 1.0)).xyz;');
        decl += '\nvarying vec3 vLamp;'; body = 'acc = lampAt(vLamp, P, normal, 0.0016, 1.0) * 0.75;';
      } else {
        sh.uniforms.lampPos = { value: grp.view };
        decl += `\nuniform vec3 lampPos[${grp.n}];`; body = `for (int i = 0; i < ${grp.n}; i++) acc += lampAt(lampPos[i], P, normal, ${mode === 'B' ? '0.012' : '0.028'}, 0.0) * ${mode === 'B' ? '1.4' : '1.1'};`;
      }
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + decl)
        .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        if (lampK > 0.001) { vec3 P = -vViewPosition, acc = vec3(0.0); ${body}
          reflectedLight.directDiffuse += material.diffuseColor * lampCol * acc * lampK; }`);
    };
    m.customProgramCacheKey = () => key;
    return m;
  };
  const rep = (t, x, y) => { const c = t.clone(); c.needsUpdate = true; c.wrapS = c.wrapT = RepeatWrapping; c.repeat.set(x, y); return c; };

  const lime = T('lime', () => limestone(512, 1)), lime2 = T('lime2', () => limestone(256, 4));
  const mas = T('mas', () => masonry(512, 8, 5));
  const grd = T('grd', () => groundTex(1024, 11));
  const shaftT = T('shaft', () => shaftTex(DRUMS, 512, 1024, 17));

  const stoneMat = (o = {}, mode = 'A') => lit(new MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0, ...o }), mode);
  const mBase = (mode) => stoneMat({ map: rep(lime.map, 2, 1), normalMap: rep(lime.normalMap, 2, 1), roughnessMap: rep(lime.roughnessMap, 2, 1) }, mode);
  const mShaft = (mode) => { const m = stoneMat({ map: shaftT.map, roughnessMap: shaftT.roughnessMap, normalMap: rep(lime.normalMap, 3, 6) }, mode); m.normalScale.set(0.5, 0.5); return m; };
  const mCap = (mode) => stoneMat({ map: rep(lime.map, 2, 2), normalMap: rep(lime.normalMap, 2, 2), roughnessMap: rep(lime.roughnessMap, 2, 2) }, mode);
  const mBull = (mode) => { const m = stoneMat({ map: rep(lime.map, 1, 1), normalMap: rep(lime.normalMap, 1, 1), roughnessMap: rep(lime.roughnessMap, 1, 1) }, mode); m.normalScale.set(0.22, 0.22); return m; };
  const matBase = mBase('A'), matShaft = mShaft('A'), matCap = mCap('A'), matBull = mBull('A');
  const matWall = stoneMat({ map: mas.map, normalMap: mas.normalMap, roughnessMap: mas.roughnessMap });
  const matGround = stoneMat({ map: rep(grd.map, 1, 1), normalMap: rep(grd.normalMap, 1, 1), roughnessMap: rep(grd.roughnessMap, 1, 1), vertexColors: true }, 'ground');
  matGround.normalScale.set(0.9, 0.9); matGround.color.setRGB(0.95, 1.02, 1.13);

  const shadowy = (o) => { o.castShadow = true; o.receiveShadow = true; return o; };

  // ------------------------------------------------------------------ the ground: the lower terrace, then the plain toward the mountain
  const hn = tnoise(77);
  {
    const g = new PlaneGeometry(1600, 1400, 160, 140); g.rotateX(-Math.PI / 2);
    const p = g.attributes.position, uv = g.attributes.uv, colA = [];
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i) - 400;
      p.setZ(i, z);
      const far = 0;
      p.setY(i, (tfbm(hn, x / 1600 + 0.5, z / 1400 + 0.5, 40, 3) - 0.5) * 0.25 + far * 3);
      uv.setXY(i, x / 14, z / 14);
      const m = tfbm(hn, x / 1600 + 0.3, z / 1400 + 0.7, 12, 4), k = 0.9 + (m - 0.5) * 0.35;
      colA.push(k, k * (0.99 + (m - 0.5) * 0.06), k * (0.97 - far * 0.05));
    }
    g.setAttribute('color', new Float32BufferAttribute(colA, 3)); g.computeVertexNormals();
    const ground = new Mesh(g, matGround); ground.receiveShadow = true; scene.add(ground);
  }

  // ------------------------------------------------------------------ the mountain: Kuh-e Rahmat, bare rock in strata, gullies, scree
  // The real slope rises straight behind the terrace: bare grey limestone in thick beds dipping gently to the
  // right, weathered back into ledges and short cliffs, cut by gullies whose fans of pale scree spill onto the plain;
  // dark specks of almond scrub and wild pistachio. Seen through the dusty air it pales and blues with distance.
  const hazeU = { hazeCol: { value: new Color() }, hazeK: { value: 0.0022 } };
  const mtnMat = new MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, fog: false });
  const rockN = T('rockN', () => { // grey tileable fbm for the per-pixel rock pattern
    const S = 256, n = tnoise(97), px = new Uint8ClampedArray(S * S * 4);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const v = tfbm(n, x / S, y / S, 8, 5, 0.55) * 255, i = (y * S + x) * 4; px[i] = px[i + 1] = px[i + 2] = v; px[i + 3] = 255; }
    return texFrom(px, S, S);
  });
  hazeU.rockN = { value: rockN }; lampU.patN.value = rockN;
  // Per pixel: the rock's own relief (boulders, ledges along the beds, joints, small knobs) as a height turned into
  // a bumped normal, and its colour: warm tan limestone with pinkish-brown patches, pale veins of calcite, dark
  // run-off streaks down the cliffs, scrub on the gentler ground.
  mtnMat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, hazeU);
    sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      vec3 Ng = normalize(vWn), tw = vec3(0.0, smoothstep(0.55, 0.8, Ng.y), 0.0);
      float dist = length(vWp - cameraPosition);
      float n1 = TR(vWp, tw, 70.0), n2 = TR(vWp, tw, 13.0), n4 = TR(vWp + 31.0, tw, 4.5), sl = 1.0 - Ng.y;
      float h0 = rockHn(vWp, n2, n4, dist);
      float cliff = smoothstep(0.2, 0.46, sl + (n1 - 0.5) * 0.5);
      float bf = fract((vWp.y + vWp.x * 0.05 + (n1 - 0.5) * 16.0 + (n2 - 0.5) * 3.0) / 13.0), rock = smoothstep(0.55, 0.68, bf) * smoothstep(0.4, 0.56, n1 * 0.6 + n2 * 0.4);
      float vein = smoothstep(0.035, 0.0, abs(n4 - 0.5)) * smoothstep(0.45, 0.6, n1);
      float streak = smoothstep(0.5, 0.75, texture2D(rockN, vec2(vWp.x / 9.0 + vWp.z / 17.0, vWp.y / 90.0)).r) * cliff;
      float k = mix(1.04, 0.78, cliff) * (0.84 + 0.32 * n2) * (0.94 + 0.12 * n4);
      k *= 1.0 - 0.4 * smoothstep(0.7, 0.78, fract(n4 * 7.0 + n2 * 3.0) * n4 + 0.3) * (1.0 - cliff) * smoothstep(8.0, 30.0, vWp.y); // dark scrub
      k *= 1.0 - 0.32 * streak; k *= 1.0 - 0.3 * rock;
      diffuseColor.rgb *= k * mix(vec3(1.0), vec3(1.07, 0.93, 0.86), smoothstep(0.45, 0.7, n1));
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62, 0.58, 0.52), vein * 0.25);
      diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.8, 0.84, 0.9), rock);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      if (dist < 900.0) { // the slope of the rock's relief by finite differences in world space (no screen-space blockiness)
        float e = 0.6 + dist * 0.002, fade = 1.0 - smoothstep(500.0, 900.0, dist);
        vec3 T1 = normalize(cross(Ng, abs(Ng.z) > 0.9 ? vec3(0.0, 1.0, 0.0) : vec3(0.0, 0.0, 1.0))), T2 = cross(T1, Ng);
        float h1 = rockH(vWp + T1 * e, tw, dist), h2 = rockH(vWp + T2 * e, tw, dist);
        vec3 Nw = normalize(Ng - (T1 * (h1 - h0) + T2 * (h2 - h0)) / e * 0.85 * fade);
        normal = normalize((viewMatrix * vec4(Nw, 0.0)).xyz); }`);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; varying vec3 vWn;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvWp = (modelMatrix * vec4(transformed, 1.0)).xyz; vWn = normalize(mat3(modelMatrix) * objectNormal);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
uniform vec3 hazeCol; uniform float hazeK; uniform sampler2D rockN; varying vec3 vWp; varying vec3 vWn;
      float TR(vec3 p, vec3 w, float s) { return mix(texture2D(rockN, p.xy / s).r, texture2D(rockN, p.xz / s).r, w.y); }
      float terr(float v, float n, float sh) { float q = v * n, f = fract(q); return (floor(q) + smoothstep(sh, 1.0, f)) / n; }
      // relief in metres: tiers of blocky outcrops (14 m), smaller blocks and boulders (4.5 m), the ledges along the beds
      float rockHn(vec3 p, float a, float b, float dist) {
        float bed = fract((p.y + p.x * 0.05 + (a - 0.5) * 3.0) / 13.0);
        return terr(a, 5.0, 0.72) * 5.0 + terr(b, 4.0, 0.6) * 1.5 * (1.0 - smoothstep(250.0, 500.0, dist)) + smoothstep(0.55, 0.68, bed) * 2.2 * (1.0 - smoothstep(500.0, 900.0, dist));
      }
      float rockH(vec3 p, vec3 w, float dist) { return rockHn(p, TR(p, w, 13.0), TR(p + 31.0, w, 4.5), dist); }`)
      .replace('#include <fog_fragment>', `{ float d = length(vWp - cameraPosition);
        float hz = (1.0 - exp(-d * hazeK)) * mix(1.0, 0.55, smoothstep(0.0, 260.0, vWp.y));
        gl_FragColor.rgb = mix(gl_FragColor.rgb, hazeCol, clamp(hz, 0.0, 0.7)); }
        #include <fog_fragment>`);
  };
  let mtnH = null; // the mountain's height grid, for placing the tombs on it
  const TOMBS = [{ x: 118, y: 38 }, { x: 262, y: 46 }];
  const tM = performance.now();
  {
    const W = 2600, D = 1000, g = new PlaneGeometry(W, D, 560, 220); g.rotateX(-Math.PI / 2);
    const p = g.attributes.position, nA = tnoise(91), nB = tnoise(92), nC = tnoise(93), nD = tnoise(94);
    const Hs = new Float32Array(p.count), Ld = new Float32Array(p.count);
    const ridged = (u, v, f, o) => { let s = 0, a = 0.5, t = 0; for (let k = 0; k < o; k++) { const q = 1 - Math.abs(2 * nD(u * f, v * f, f) - 1); s += a * q * q * q; t += a; a *= 0.5; f *= 2; } return s / t; };
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i) - 700; // z from -200 to -1200
      const u = x / W + 0.5, v = (z + 200) / -D;
      const foot = 250 + 60 * (tfbm(nC, u, 0.7, 5, 3) - 0.5);                 // where the slope leaves the plain
      const t = MathUtils.clamp((-z - foot) / 420, 0, 1), rise = Math.pow(t, 0.8) * (1.6 - 0.6 * t);
      const crest = 82 + 60 * tfbm(nA, u, 0.3, 5, 4) - 18 * Math.exp(-Math.pow((x + 60) / 220, 2));
      const gul = 1 - Math.abs(2 * tfbm(nB, u + 0.025 * tfbm(nC, u, v, 8, 3), v * 0.35, 46, 4, 0.55, 4) - 1); // gullies run down the slope
      const spur = ridged(u, v * 0.6, 14, 5);
      let h = crest * rise * (0.82 + 0.3 * spur) - Math.pow(gul, 5) * 15 * Math.sin(Math.PI * Math.min(1, t * 1.1));
      // bedding: the slope weathers into ledges, the layers dipping a little toward +x
      const dip = h + x * 0.05, step = 11, f = dip / step - Math.floor(dip / step);
      const ledge = (f * f * (3 - 2 * f) - 0.5) * step * 0.3 * MathUtils.smoothstep(0.04, 0.2, t) * (0.5 + spur);
      const crags = ((ridged(u + 0.37, v * 1.6, 140, 3) - 0.2) * 30 + Math.pow(ridged(u * 1.7 + 0.11, v * 2.4, 260, 2), 2) * 22 + Math.pow(ridged(u * 3.1 + 0.5, v * 4.2, 520, 2), 3) * 9) * 0.42 * MathUtils.smoothstep(0.02, 0.22, t);
      const lm = 0;
      // the beds: risers of bare cliff between gentler treads, broken where the mask fades
      const kq = (h + x * 0.05) / 12, fl = Math.floor(kq), fr = kq - fl, ss = MathUtils.smoothstep(0.84, 0.97, fr);
      const hT = (fl + ss) * 12 - x * 0.05, bm = MathUtils.smoothstep(0.15, 0.38, hn(x * 0.011 + 3, z * 0.02)) * MathUtils.smoothstep(0.05, 0.3, t);
      h = Math.max(h * (1 - bm) + hT * bm + crags * (1 - bm * 0.5), 0);
      p.setXYZ(i, x, h, z); Hs[i] = gul; Ld[i] = f;
    }
    // the tombs: where each is cut, the hill stands as a cliff 16 m high (the rock behind kept, the slope in front
    // cut down to a ledge), as the real ones are carved in a scarp of the mountain
    for (const t of TOMBS) {
      const ci = Math.round((t.x / W + 0.5) * 560); let j = 220; while (j > 0 && p.getY(j * 561 + ci) < t.y) j--;
      t.z = p.getZ(j * 561 + ci); t.y0 = t.y - 2; t.top = t.y0 + 17.5;
      for (let i = 0; i < p.count; i++) {
        const dx = Math.abs(p.getX(i) - t.x); if (dx > 17) continue;
        const w = 1 - MathUtils.smoothstep(dx, 11, 17), dz = p.getZ(i) - t.z, y = p.getY(i);
        if (dz <= -4 && dz > -30) p.setY(i, MathUtils.lerp(y, Math.max(y, t.top + 0.5 + hn(p.getX(i) * 0.2, dz * 0.2)), w));
        else if (dz > 0.5 && dz < 14) p.setY(i, MathUtils.lerp(y, Math.min(y, t.y0 - 1.5 + dz * 0.3), w));
      }
    }
    g.computeVertexNormals();
    // cavities (gullies, the foot of each ledge) hold shadow: compare each point with its neighbours
    const NX = 561, NZ = 221, cav = new Float32Array(p.count);
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
      let s = 0, n = 0;
      for (const [di, dj] of [[-3, 0], [3, 0], [0, -3], [0, 3], [-2, -2], [2, 2], [-2, 2], [2, -2]]) { const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= NX || b >= NZ) continue; s += p.getY(b * NX + a); n++; }
      cav[j * NX + i] = s / n - p.getY(j * NX + i);
    }
    const nr = g.attributes.normal, colA = [], sp = tnoise(95);
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i), x = p.getX(i), z = p.getZ(i), slope = 1 - nr.getY(i);
      const bedTone = hn(Math.floor((y + x * 0.05) / 11) * 3.1, 7.7) - 0.5;
      let r = 0.58, gg = 0.5, b = 0.41;                                     // warm tan limestone, as the tomb cliffs show it
      r += bedTone * 0.09; gg += bedTone * 0.08; b += bedTone * 0.065;
      const pink = MathUtils.smoothstep(0.55, 0.75, sp(x * 0.012 + 5, y * 0.02 + z * 0.01)); r += pink * 0.02; gg -= pink * 0.03; b -= pink * 0.035;
      const crag = MathUtils.smoothstep(0.18, 0.45, slope);                   // cliff faces: browner weathering crust, streaked
      const streak = sp(x * 0.35, y * 0.02) - 0.5;
      r -= crag * (0.14 + streak * 0.1); gg -= crag * (0.15 + streak * 0.1); b -= crag * (0.14 + streak * 0.08);
      const tread = MathUtils.smoothstep(0.3, 0.12, slope) * (Ld[i] > 0.7 ? 1 : 0.6); // ledge treads and benches: pale dust and scree
      r += tread * 0.03; gg += tread * 0.025; b += tread * 0.015;
      const scrub = MathUtils.smoothstep(0.62, 0.8, sp(x * 0.21 + 13, z * 0.21)) * MathUtils.smoothstep(0.55, 0.2, slope) * MathUtils.smoothstep(6, 30, y) * 0.5;
      r -= scrub * 0.32; gg -= scrub * 0.27; b -= scrub * 0.26;
      const gully = MathUtils.smoothstep(0.75, 0.97, Hs[i]); r -= gully * 0.06; gg -= gully * 0.06; b -= gully * 0.05;
      const fan = MathUtils.smoothstep(30, 0, y) * MathUtils.smoothstep(0.4, 0.8, Hs[i] + 0.25 * hn(x * 0.03, z * 0.03)); // scree fans at the foot
      r += fan * 0.09; gg += fan * 0.08; b += fan * 0.06;
      const plain = MathUtils.smoothstep(6, 0, y); r = r * (1 - plain) + 0.72 * plain; gg = gg * (1 - plain) + 0.63 * plain; b = b * (1 - plain) + 0.5 * plain;
      const ao = 1 - MathUtils.clamp(cav[i] * 0.06, -0.12, 0.38); r *= ao; gg *= ao; b *= ao * 0.98;
      colA.push(Math.pow(Math.max(r, 0), 2.2), Math.pow(Math.max(gg, 0), 2.2), Math.pow(Math.max(b, 0), 2.2)); // sRGB tones -> linear
      g.attributes.uv.setXY(i, x / 9, (y + x * 0.05) / 9);
    }
    g.setAttribute('color', new Float32BufferAttribute(colA, 3));
    const m = new Mesh(g, mtnMat); m.receiveShadow = true; scene.add(m);
    times.mtn = Math.round(performance.now() - tM);
    mtnH = { W, D, NX, NZ, y: (x, z) => { const fx = (x / W + 0.5) * (NX - 1), fz = (z + 200 + D) / D * (NZ - 1), i = Math.round(fx), j = Math.round(fz); return p.getY(MathUtils.clamp(j, 0, NZ - 1) * NX + MathUtils.clamp(i, 0, NX - 1)); } };
  }

  // ------------------------------------------------------------------ the royal tombs cut in the slope above the terrace
  // Two of them face the terrace from Kuh-e Rahmat: a sheer face dressed back into the hill, the facade of a palace
  // carved in it with the throne relief above, the cliff cut away square on both sides.
  const tombMat = T('tomb', () => { const t = tombTex(512, 768, 301); return new MeshStandardMaterial({ fog: true, map: t.map, normalMap: t.normalMap, roughness: 0.95, metalness: 0, emissive: 0xffb070, emissiveMap: t.map, emissiveIntensity: 0 }); });
  tombMat.normalScale.set(1.4, 1.4); tombMat.color.setRGB(0.74, 0.64, 0.52);
  for (const t of TOMBS) {
    const { x: tx, z, y0, top } = t, S = [];
    S.push(box(17, top - y0 + 3, 7, [tx, (top + y0) / 2 - 0.5, z - 2.5]));          // the face dressed back into the cliff
    S.push(box(14, 3, 3.5, [tx, y0 - 1.5, z + 1.2]));                                 // the rough platform below
    const cg = merge(S), cc = []; for (let i = 0; i < cg.attributes.position.count; i++) cc.push(0.36, 0.3, 0.24); // the rock's tone, linear
    cg.setAttribute('color', new Float32BufferAttribute(cc, 3));
    scene.add(shadowy(new Mesh(cg, mtnMat)));
    const f = new PlaneGeometry(11, 16.5); f.translate(tx, y0 + 8.25, z + 1.35);
    const fm = new Mesh(f, tombMat); fm.receiveShadow = true; scene.add(fm);
  }

  // dust in the low desert air: a veil over the foot of the mountain, thick at the ground and gone higher up
  const haze = (() => {
    const c = document.createElement('canvas'); c.width = 4; c.height = 128;
    const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 128);
    gr.addColorStop(0, '#000'); gr.addColorStop(0.5, '#3a3a3a'); gr.addColorStop(1, '#fff'); // alphaMap reads the grey
    g.fillStyle = gr; g.fillRect(0, 0, 4, 128);
    const t = new CanvasTexture(c);
    const m = new MeshBasicMaterial({ alphaMap: t, transparent: true, depthWrite: false, fog: false, toneMapped: false, opacity: 0.5 });
    const pl = new Mesh(new PlaneGeometry(2400, 34), m); pl.position.set(0, 17 - 1, -265); pl.renderOrder = 1; scene.add(pl);
    return m;
  })();

  // ------------------------------------------------------------------ the Apadana: platform, relief stair, columns
  // Built in its own frame (x: west along the north front, z: north, out of the front) and set down where it really
  // stands: its north front 62 m south of the Gate's centre, the stair's middle 38 m east of it. World: +x south, -z east.
  const PY = 2.6, FZ = -8, PX0 = -56, PX1 = 56, PZ1 = -120;
  const ap = new Group(); ap.rotation.y = -Math.PI / 2; ap.position.set(54, 0, -38); scene.add(ap);
  const A = (lx, lz) => [-lz + 54, lx - 38]; // Apadana frame -> world (x, z)
  {
    const plat = boxMap(box(PX1 - PX0, PY, FZ - PZ1, [(PX0 + PX1) / 2, PY / 2, (FZ + PZ1) / 2]), 8, [0.3, 0.1]);
    ap.add(shadowy(new Mesh(plat, matWall)));
    // its paved top
    const top = new PlaneGeometry(PX1 - PX0, FZ - PZ1, 40, 40); top.rotateX(-Math.PI / 2); top.translate((PX0 + PX1) / 2, PY + 0.01, (FZ + PZ1) / 2);
    const uv = top.attributes.uv, tp = top.attributes.position, c = [];
    for (let i = 0; i < uv.count; i++) { uv.setXY(i, tp.getX(i) / 14 + 0.37, tp.getZ(i) / 14); c.push(1, 1, 1); }
    top.setAttribute('color', new Float32BufferAttribute(c, 3));
    const tm = new Mesh(top, matGround); tm.receiveShadow = true; ap.add(tm);
  }
  // the north facade: three registers of delegations, a band of rosettes, merlons along the edge
  const proc = T('proc', () => processionTex(2048, 256, 26, 31));
  const matRelief = stoneMat({ map: rep(lime.map, 26 / 3, 2.6 / 3), normalMap: proc.normalMap, roughnessMap: rep(lime.roughnessMap, 26 / 3, 1) });
  matRelief.normalMap.wrapS = RepeatWrapping; matRelief.normalScale.set(1.3, 1.3);
  const SX0 = -20, SX1 = 20, SC0 = -6, SC1 = 6; // stair from SX0 to SX1, the central projection SC0..SC1
  {
    const faces = [];
    const face = (x0, x1, y0, y1, z) => { const g = new PlaneGeometry(x1 - x0, y1 - y0); g.translate((x0 + x1) / 2, (y0 + y1) / 2, z); const uv = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, (p.getX(i) - PX0) / 26, (p.getY(i) - y0) / (y1 - y0)); return g; };
    faces.push(face(PX0, SX0, 0, PY, FZ + 0.02), face(SX1, PX1, 0, PY, FZ + 0.02));
    const fm = new Mesh(merge(faces), matRelief); fm.receiveShadow = true; ap.add(fm);
    // the cornice above the reliefs and the merlons on it
    ap.add(shadowy(new Mesh(boxMap(merge([box(SX0 - PX0, 0.22, 0.5, [(PX0 + SX0) / 2, PY + 0.11, FZ - 0.15]), box(PX1 - SX1, 0.22, 0.5, [(SX1 + PX1) / 2, PY + 0.11, FZ - 0.15])]), 3), matBase)));
  }
  // the double stair: two flights rising toward the central projection, each behind a sloping parapet carved with
  // guards climbing and the lion and bull
  const stairT = T('stair', () => stairTex(2048, 512, 47));
  const matStair = stoneMat({ map: rep(lime.map, 2, 1), normalMap: stairT.normalMap, roughnessMap: rep(lime.roughnessMap, 2, 1) });
  matStair.normalScale.set(1.3, 1.3);
  const merlonG = merlon(0.85, 1.0, 0.42), merlonAt = [];
  for (let x = PX0 + 0.6; x < SX0 - 0.4; x += 1.05) if (R() < 0.2) merlonAt.push([x, PY + 0.22, FZ - 0.15]);
  for (let x = SX1 + 0.5; x < PX1; x += 1.05) if (R() < 0.2) merlonAt.push([x, PY + 0.22, FZ - 0.15]);
  {
    const S = [], P = [];
    const PZ = FZ + 3.6; // parapet front plane
    // the central projection, rising a metre above the platform
    S.push(boxMap(box(SC1 - SC0, PY + 1.0, 3.8, [(SC0 + SC1) / 2, (PY + 1.0) / 2, FZ + 1.9]), 4));
    for (let x = SC0 + 0.5; x < SC1 - 0.3; x += 1.05) merlonAt.push([x, PY + 1.0, FZ + 3.0]);
    for (const side of [-1, 1]) {
      const xo = side < 0 ? SX0 : SX1, xi = side < 0 ? SC0 : SC1, L = Math.abs(xi - xo), steps = 31;
      // steps, seen above the parapet
      for (let k = 0; k < steps; k++) { const x = xo + (xi - xo) * (k + 0.5) / steps, y = (k + 1) * (PY / steps); S.push(boxMap(box(L / steps + 0.01, y, 3.2, [x, y / 2, FZ + 1.8]), 4)); }
      // the parapet: a sloping slab, its face carved
      const sh = new Shape(); sh.moveTo(0, 0); sh.lineTo(L, 0); sh.lineTo(L, PY + 1.0); sh.lineTo(0, 1.0); sh.lineTo(0, 0);
      const pg = new ExtrudeGeometry(sh, { depth: 0.45, bevelEnabled: false });
      const uv = pg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / L, uv.getY(i) / (PY + 1.0));
      if (side > 0) { pg.scale(-1, 1, 1); const ix = pg.index; if (ix) for (let i = 0; i < ix.count; i += 3) { const a = ix.getX(i + 1); ix.setX(i + 1, ix.getX(i + 2)); ix.setX(i + 2, a); } else { const pa = pg.attributes.position; for (let i = 0; i < pa.count; i += 3) for (const at of [pa, pg.attributes.normal, pg.attributes.uv]) { const n = at.itemSize; for (let c = 0; c < n; c++) { const t = at.array[(i + 1) * n + c]; at.array[(i + 1) * n + c] = at.array[(i + 2) * n + c]; at.array[(i + 2) * n + c] = t; } } pg.computeVertexNormals(); } }
      pg.translate(xo, 0, PZ - 0.45);
      P.push(pg);
      // merlons stepping up the parapet
      const nM = Math.floor(L / 1.0);
      for (let k = 0; k < nM; k++) { const f = (k + 0.5) / nM, x = xo + (xi - xo) * f; merlonAt.push([x, 1.0 + (PY) * Math.floor(f * 6) / 6, PZ - 0.22]); }
    }
    ap.add(shadowy(new Mesh(merge(S), matWall)));
    ap.add(shadowy(new Mesh(merge(P.map(clean)), matStair)));
    // the guards facing each other on the central panel
    const cp = new PlaneGeometry(SC1 - SC0 - 0.4, PY + 0.8); cp.translate((SC0 + SC1) / 2, (PY + 0.8) / 2 + 0.1, FZ + 3.82);
    const cpu = cp.attributes.uv; for (let i = 0; i < cpu.count; i++) cpu.setXY(i, cpu.getX(i) * 0.44 + 0.3, cpu.getY(i));
    ap.add(new Mesh(cp, matRelief));
  }
  {
    const mm = new InstancedMesh(merlonG, matBase, merlonAt.length), o = new Object3D();
    merlonAt.forEach(([x, y, z], i) => { o.position.set(x, y, z); o.rotation.set(0, 0, (R() - 0.5) * 0.03); const s = R() < 0.2 ? 0.55 + R() * 0.3 : 1; o.scale.set(1, s, 1); o.updateMatrix(); mm.setMatrixAt(i, o.matrix); });
    ap.add(shadowy(mm));
  }

  // columns: the Apadana's 6×6 hall and its porticoes on the platform, the Gate's own, and a few elsewhere
  const cols = []; // { x, y, z, kind: 'full'|'cap'|'shaft'|'stump'|'base'|'none' }
  // We stand at the north-west corner of the terrace, by the top of the great stair, and look south-east: the Gate's
  // west door with its two bulls in front of us, the Apadana beyond it on the right, the mountain behind them all.
  const camP = new Vector3(-10, 2.0, 42), camL = new Vector3(22.7, 8.8, -8.3);
  const fwd = camL.clone().sub(camP).normalize(), rgt = new Vector3().crossVectors(fwd, new Vector3(0, 1, 0)).normalize(), upv = new Vector3().crossVectors(rgt, fwd);
  // The Apadana: of its 72 columns thirteen still stand, a few with what is left of their capitals; of the others
  // the bell bases, a drum or two, or nothing.
  const ST = { h: { '0,0': 'bell', '3,1': 'shaft', '5,4': 'cap', '2,3': 'shaft' }, n: { '1,0': 'shaft', '4,0': 'cap', '2,1': 'bell' }, w: { '0,1': 'shaft', '0,3': 'shaft', '1,2': 'bell', '1,4': 'shaft' }, e: { '0,0': 'cap', '1,3': 'bell' } };
  const addA = (lx, lz, kind) => { const [x, z] = A(lx, lz); cols.push({ x, y: PY, z, kind: kind || (R() < 0.7 ? 'base' : R() < 0.5 ? 'stump' : 'none') }); };
  for (let j = 0; j < 6; j++) for (let k = 0; k < 6; k++) addA((j - 2.5) * 8.65, FZ - 27 - k * 8.65, ST.h[`${j},${k}`]);
  for (let j = 0; j < 6; j++) for (let k = 0; k < 2; k++) addA((j - 2.5) * 8.65, FZ - 5.5 - k * 8.65, ST.n[`${j},${k}`]);
  for (let k = 0; k < 2; k++) for (let j = 0; j < 6; j++) { addA(37.5 + k * 8.65, FZ - 27 - j * 8.65, ST.w[`${k},${j}`]); addA(-37.5 - k * 8.65, FZ - 27 - j * 8.65, ST.e[`${k},${j}`]); }
  // the Gate of All Nations at the origin: its square hall's four columns, three still standing
  const GX = 0, GZ = 0, GR = 0, GY = 0.7;
  for (const [x, z, kind] of [[4.1, 4.1, 'bell'], [-4.1, 4.1, 'cap'], [-4.1, -4.1, 'cap'], [4.1, -4.1, 'base']]) cols.push({ x, y: GY, z, kind, gate: true });
  // the hall of a hundred columns, east of the Apadana court: only bases are left
  for (let j = 0; j < 10; j++) for (let k = 0; k < 10; k++) if (R() < 0.7) cols.push({ x: 59 + j * 6.9, y: 0, z: -119 - k * 6.9, kind: 'base', small: true });

  // instancing
  const geoBase = columnBase(), geoShaft = columnShaft(), geoCap = columnCapital(), geoCap2 = columnCapitalLow(), geoBull = T('bulls', bulls);
  const kinds = { base: [], shaft: [], cap: [], cap2: [], bull: [] }, lampOf = { base: [], shaft: [], cap: [], cap2: [], bull: [] };
  const o = new Object3D();
  const camDir = (x, z, k) => { const d = new Vector2(camP.x - x, camP.z - z).normalize(); return [x + d.x * k, z + d.y * k]; };
  for (const c of cols) {
    if (c.kind === 'none') continue;
    const rot = R() * Math.PI * 2, s = c.gate ? 0.82 : c.small ? 0.55 : 1;
    o.rotation.set(0, rot, 0); o.scale.setScalar(s);
    o.position.set(c.x, c.y, c.z); o.updateMatrix(); kinds.base.push(o.matrix.clone());
    let sh = 0;
    if (c.kind === 'stump') sh = DRUMS[Math.floor(R() * 3)] + 0.004;
    else if (c.kind === 'shaft') sh = 0.7 + R() * 0.3;
    else if (c.kind === 'cap' || c.kind === 'full' || c.kind === 'bell') sh = 1;
    if (c.kind === 'bell') { o.scale.setScalar(s); o.position.set(c.x, c.y + (COL.base + COL.shaft) * s, c.z); o.updateMatrix(); kinds.cap2.push(o.matrix.clone()); }
    if (sh > 0) { o.position.set(c.x, c.y + COL.base * s, c.z); o.scale.set(s, s * sh, s); o.updateMatrix(); kinds.shaft.push(o.matrix.clone()); c.top = c.y + (COL.base + COL.shaft * sh) * s; }
    if (c.kind === 'cap' || c.kind === 'full') {
      o.scale.setScalar(s); o.position.set(c.x, c.top, c.z); o.updateMatrix(); kinds.cap.push(o.matrix.clone());
      c.top += COL.cap * s;
      if (c.kind === 'full') { o.position.set(c.x, c.top, c.z); o.rotation.set(0, (R() < 0.5 ? 0 : Math.PI / 2) + 0.35 + R() * 0.3, 0); o.updateMatrix(); kinds.bull.push(o.matrix.clone()); }
    }
    c.standing = sh > 0.5;
    // as at the real site only some columns get a floodlight: those still crowned with a capital, and the gate's
    const [lx, lz] = camDir(c.x, c.z, 3.2), lamp = c.standing && (c.kind !== 'shaft' || c.gate || R() < 0.5) ? [lx, c.y + 0.3, lz] : [0, -1e4, 0];
    for (const k of ['base', 'shaft', 'cap', 'cap2', 'bull']) while (lampOf[k].length < kinds[k].length) lampOf[k].push(lamp);
  }
  const tint = new Color();
  const inst = (geo, mat, list, lamps, vary = 0.06) => {
    geo.setAttribute('aLamp', new InstancedBufferAttribute(new Float32Array(lamps.flat()), 3));
    const m = new InstancedMesh(geo, mat, list.length);
    list.forEach((mx, i) => { m.setMatrixAt(i, mx); tint.setRGB(1, 1, 1).multiplyScalar(1 - vary + R() * vary * 2); tint.g *= 0.99 + R() * 0.02; m.setColorAt(i, tint); });
    m.instanceMatrix.needsUpdate = true; return shadowy(m);
  };
  const geoBullFree = geoBull.clone();
  scene.add(inst(geoBase, mBase('inst'), kinds.base, lampOf.base), inst(geoShaft, mShaft('inst'), kinds.shaft, lampOf.shaft), inst(geoCap, mCap('inst'), kinds.cap, lampOf.cap), inst(geoCap2, mCap('inst'), kinds.cap2, lampOf.cap2), inst(geoBull, mBull('inst'), kinds.bull, lampOf.bull));

  // a fallen double-bull capital, set up on a low plinth in the court the way visitors meet it
  const HX = 31, HZ = -9, HR = 0.42;
  let flagAt = () => false; // is there a paving slab here (set once the paving is laid)
  {
    const ped = boxMap(merge([box(3.6, 0.9, 2.0, [0, 0.45, 0]), box(3.9, 0.2, 2.3, [0, 0.1, 0])]), 2);
    const bull = geoBullFree; bull.translate(0, 0.9, 0);
    for (const g of [ped, bull]) { g.rotateY(HR); g.translate(HX, 0, HZ); }
    scene.add(shadowy(new Mesh(ped, matCap)), shadowy(new Mesh(bull, matBull)));
  }

  // ------------------------------------------------------------------ the Gate of All Nations
  // Two doors survive of its three: the west one, toward us, guarded by a pair of bulls, the east one by a pair of
  // winged bulls with men's heads. Each beast is carved from the pier itself, the forequarters standing free at the
  // pier's outer end, the flank in relief on both long faces; above their backs the piers go up in courses of huge
  // blocks to a ragged top some 11 m up. The hall between them (its mud-brick walls long gone) is a low earthen
  // platform with the four column bases.
  {
    const P = { stone: [], plinth: [], body: [], wing: [] };
    const mirror = (g) => { g.scale(-1, 1, 1); const ix = g.index; for (let i = 0; i < ix.count; i += 3) { const a = ix.getX(i + 1); ix.setX(i + 1, ix.getX(i + 2)); ix.setX(i + 2, a); } g.computeVertexNormals(); return g; };
    let seed = 0;
    T('piers', () => {
      for (const [door, kind] of [[1, 'bull'], [-1, 'man']]) for (const side of [1, -1]) {
        const g = gatePier(++seed, kind);
        for (const k of Object.keys(P)) {
          const q = g[k]; if (!q) continue;
          q.scale(1.28, 1.28, 1.15); q.translate(1.9, 0, 0); if (side < 0) mirror(q);   // piers 2.8 m thick, 7.4 m long, some 13 m high; the passage 3.8 m wide
          q.translate(0, 0, 12.4); if (door < 0) q.rotateY(Math.PI);
          P[k].push(q);
        }
      }
    });
    const ash = T('ashlar', () => ashlarTex(512, 6, 201));
    const matGate = stoneMat({ map: ash.map, normalMap: ash.normalMap, roughnessMap: ash.roughnessMap, vertexColors: true });
    matGate.normalScale.set(0.5, 0.5);
    const matBeast = stoneMat({ map: rep(ash.map, 1, 1), normalMap: rep(ash.normalMap, 1, 1), roughnessMap: rep(ash.roughnessMap, 1, 1) });
    matBeast.normalScale.set(0.6, 0.6);
    // the east door's lintel, still across its piers
    P.body.push(boxMap(erode(rbox(-5.0, 5.0, 12.9, 14.4, -13.4, -11.5, 0.08, 8), 0.05, 1.4, 7), 3));
    scene.add(shadowy(new Mesh(mergeC(P.stone), matGate)), shadowy(new Mesh(mergeC(P.plinth), matGate)), shadowy(new Mesh(merge(P.body), matBeast)), shadowy(new Mesh(merge(P.wing), matBeast)));
    // the hall's floor: a low platform of earth, its edge plastered with mud and straw
    const pod = boxMap(erode(rbox(-12.6, 12.6, -0.3, GY, -12.6, 7.6, 0.25, 24), 0.06, 0.5, 9), 5);
    const matPod = stoneMat({ color: 0xcdbb9c, map: rep(grd.map, 1, 1), normalMap: rep(grd.normalMap, 1, 1), roughness: 1 }, 'ground');
    scene.add(shadowy(new Mesh(pod, matPod)));
  }

  // ------------------------------------------------------------------ the surviving paving: worn flagstones near the monuments
  // Laid in rows of uneven width, each row cut into slabs of uneven length; slabs rounded and dished by wear, some
  // tilted or sunk, many lost so the packed earth shows between them, fewer the farther from the gate's passage.
  {
    const slabs = [], tones = [];
    const pave = (ox, oz, rot, x0, x1, z0, z1, keep) => {
      const c = Math.cos(rot), s = Math.sin(rot);
      let z = z0;
      while (z < z1) {
        const wz = 0.8 + R() * 0.7; let x = x0 + (R() - 0.5) * 0.8;
        while (x < x1) {
          const lx = 0.9 + R() * 1.5, cx = x + lx / 2, cz = z + wz / 2;
          if (R() < keep(cx, cz)) {
            const wx = ox + cx * c + cz * s, wzz = oz - cx * s + cz * c;
            const sunk = R() < 0.15 ? -0.05 - R() * 0.06 : 0;
            o.position.set(wx, -0.085 + sunk * 0.5 + R() * 0.025, wzz); o.rotation.set((R() - 0.5) * 0.03, rot + (R() - 0.5) * 0.03, (R() - 0.5) * 0.03);
            o.scale.set(lx - 0.04 - R() * 0.06, 0.24, wz - 0.04 - R() * 0.06); o.updateMatrix(); slabs.push(o.matrix.clone());
            const t = 0.66 + R() * 0.14; tones.push([t, t * (0.95 + R() * 0.03), t * (0.87 + R() * 0.05)]);
          }
          x += lx;
        }
        z += wz;
      }
    };
    // the gate's hall floor and the apron in front of it (gate frame: x across the passage, z out of the gate)
    const plinthAt = (x, z) => Math.abs(Math.abs(x) - 2.8) < 2.4 && z < 17.7;
    pave(GX, GZ, GR, -8, 8, 8.6, 25, (x, z) => plinthAt(x, z) || (Math.abs(x) < 1.75 && z > 17.5) ? 0 : Math.abs(x) < 0.5 && z < 17.5 ? 0.97 : 0.92 - Math.hypot(x / 8, (z - 15) / 10) * 0.55);
    // round the bull capital on its plinth
    pave(HX, HZ, HR, -3.6, 3.6, -2.8, 2.8, (x, z) => Math.abs(x) < 2.05 && Math.abs(z) < 1.25 ? 0 : 0.75);
    // the foot of the Apadana stair
    pave(54, -38, -Math.PI / 2, SX0 - 3, SX1 + 3, FZ + 3.8, FZ + 9, (x, z) => 0.85 - (z - FZ - 3.8) * 0.1);
    const sg = boxMap(erode(rbox(-0.5, 0.5, -0.5, 0.5, -0.5, 0.5, 0.06, 7), 0.012, 3.0, 12), 1.4);
    // wear: the top dished a little toward the middle
    const sp = sg.attributes.position; for (let i = 0; i < sp.count; i++) if (sp.getY(i) > 0.3) sp.setY(i, sp.getY(i) - 0.035 * (1 - Math.min(1, Math.hypot(sp.getX(i), sp.getZ(i)) * 2)));
    sg.computeVertexNormals();
    const matFlag = stoneMat({ map: rep(lime.map, 1, 1), normalMap: rep(lime.normalMap, 1, 1), roughnessMap: rep(lime.roughnessMap, 1, 1) }, 'ground');
    matFlag.normalScale.set(0.8, 0.8);
    const fm = new InstancedMesh(sg, matFlag, slabs.length);
    slabs.forEach((m, i) => { fm.setMatrixAt(i, m); fm.setColorAt(i, tint.setRGB(...tones[i])); });
    fm.receiveShadow = true; scene.add(fm);
    flagAt = (x, z) => { for (const m of slabs) { const dx = x - m.elements[12], dz = z - m.elements[14]; if (dx * dx + dz * dz < 0.5) return true; } return false; };
  }

  // ------------------------------------------------------------------ doorway frames: the Tachara and the palaces beyond
  const jamb = T('jamb', () => jambTex(256, 1024, 53));
  const matDoor = stoneMat({ color: 0xb9b2a6, map: rep(lime2.map, 1, 2), normalMap: jamb.normalMap, roughness: 0.55, roughnessMap: rep(lime2.roughnessMap, 1, 2) }, 'B');
  matDoor.normalScale.set(1.5, 1.5);
  {
    const J = [], C = [];
    const door = (x, z, ry, o) => { const d = doorway(o); for (const g of [d.jambs, d.cornice]) if (g) { g.rotateY(ry); g.translate(x, o.y || 0, z); } J.push(d.jambs); if (d.cornice) C.push(d.cornice); };
    // the hall of a hundred columns: two great stone doorways in each of its four sides
    const HD = { lintel: true, h: 7.2, w: 3.2, t: 1.7, d: 2.6 };
    [[78, -115, 0, HD], [104, -115, 0, { ...HD, lintel: false, broken: 2 }], [55, -137, Math.PI / 2, HD], [55, -163, Math.PI / 2, { ...HD, lintel: false }], [125, -137, Math.PI / 2, HD], [125, -163, Math.PI / 2, HD],
      [78, -185, 0, { ...HD, lintel: false, broken: 1 }], [104, -185, 0, HD]].forEach(([x, z, ry, oo]) => door(x, z, ry, oo));
    // the palaces south of the Apadana on their higher ground: doorway and window frames over its platform's far edge
    const TY = PY + 1.4;
    scene.add(shadowy(new Mesh(boxMap(box(34, TY, 46, [194, TY / 2, -72]), 8, [0.5, 0.2]), matWall)));
    [[181, -58, Math.PI / 2, { lintel: true }], [181, -70, Math.PI / 2, { lintel: true, h: 5.2 }], [181, -84, Math.PI / 2, { lintel: false, broken: 1 }], [190, -64, 0, { lintel: true }], [192, -80, 0, { lintel: true }], [200, -72, Math.PI / 2, { lintel: true }]].forEach(([x, z, ry, oo]) => door(x, z, ry, { ...oo, y: TY }));
    scene.add(shadowy(new Mesh(merge(J), matDoor)));
    if (C.length) scene.add(shadowy(new Mesh(merge(C), matDoor)));
  }

  // ------------------------------------------------------------------ the visitors' boardwalk from the great stair to the Gate
  const matPeb = stoneMat({ map: rep(lime.map, 1, 1), normalMap: rep(lime.normalMap, 1, 1), roughness: 1 }, 'ground');
  {
    const c = document.createElement('canvas'); c.width = 256; c.height = 32; const g = c.getContext('2d'), r2 = rng(71);
    g.fillStyle = '#a08a6c'; g.fillRect(0, 0, 256, 32);
    for (let k = 0; k < 260; k++) { g.strokeStyle = `rgba(${r2() < 0.5 ? '60,48,36' : '190,170,140'},${0.08 + r2() * 0.22})`; g.lineWidth = 0.5 + r2() * 1.2; const y = r2() * 32; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(80, y + (r2() - 0.5) * 5, 170, y + (r2() - 0.5) * 5, 256, y + (r2() - 0.5) * 3); g.stroke(); }
    for (let k = 0; k < 6; k++) { g.fillStyle = 'rgba(50,38,28,0.5)'; g.beginPath(); g.ellipse(r2() * 256, r2() * 32, 3, 1.6, 0, 0, 7); g.fill(); }
    const wt = new CanvasTexture(c); wt.colorSpace = 'srgb'; wt.anisotropy = 8;
    const matWood = lit(new MeshStandardMaterial({ map: wt, roughness: 0.9 }), 'pers-grass');
    const N = 215, pg = new BoxGeometry(3.3, 0.05, 0.185), pl = new InstancedMesh(pg, matWood, N + 2), wc = new Color();
    for (let i = 0; i < N; i++) { o.position.set((R() - 0.5) * 0.04, 0.115 + R() * 0.008, 17.8 + i * 0.2); o.rotation.set(0, (R() - 0.5) * 0.012, (R() - 0.5) * 0.01); o.scale.set(1, 1, 1); o.updateMatrix(); pl.setMatrixAt(i, o.matrix); const t = 0.75 + R() * 0.4; pl.setColorAt(i, wc.setRGB(t, t * (0.96 + R() * 0.06), t * (0.9 + R() * 0.1))); }
    for (let k = 0; k < 2; k++) { o.position.set(k ? 1.45 : -1.45, 0.045, 38.9); o.rotation.set(0, Math.PI / 2, 0); o.scale.set(13.1, 1.8, 0.6); o.updateMatrix(); pl.setMatrixAt(N + k, o.matrix); pl.setColorAt(N + k, wc.setRGB(0.5, 0.45, 0.4)); }
    scene.add(shadowy(pl));
  }

  // ------------------------------------------------------------------ rubble: fallen drums and blocks
  {
    const drum = erode(merge([columnShaft(1.15), cyl([0, 0.001, 0], [0, 1.149, 0], 0.765, 0.765, 32)]), 0.035, 1.3, 4); // closed ends, not a hollow tube
    const drums = [], blocks = [];
    const put = (list, x, y, z, rx, ry, rz, sx, sy, sz) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.scale.set(sx, sy, sz); o.updateMatrix(); list.push(o.matrix.clone()); };
    for (let k = 0; k < 10; k++) { const [x, z] = A((R() - 0.5) * 100, FZ - 4 - R() * 100); put(drums, x, PY + 0.5, z, (R() - 0.5) * 0.2, R() * 6, Math.PI / 2 + (R() - 0.5) * 0.15, 0.95, 0.4 + R() * 0.6, 0.95); }
    for (let k = 0; k < 4; k++) { const x = 16 + R() * 30, z = 10 - R() * 44; put(drums, x, 0.42, z, (R() - 0.5) * 0.2, R() * 6, Math.PI / 2 + (R() - 0.5) * 0.2, 0.9, 0.4 + R() * 0.5, 0.9); }
    for (let k = 0; k < 60; k++) { const x = -26 + R() * 70, z = 24 - R() * 70, s = 0.5 + R() * 1.4; if (Math.abs(x) < 13.5 && z > -17 && z < 26) continue; if (x > 44) continue; put(blocks, x, s * 0.2, z, (R() - 0.5) * 0.5, R() * 6, (R() - 0.5) * 0.5, s * (1 + R()), s * (0.5 + R() * 0.4), s * (0.7 + R() * 0.5)); }
    for (let k = 0; k < 40; k++) { const lx = PX0 + R() * 112, s = 0.4 + R() * 0.8, [x, z] = A(lx, FZ + 1.5 + R() * 4); if (lx > SX0 - 1 && lx < SX1 + 1) continue; put(blocks, x, s * 0.3, z, (R() - 0.5) * 0.3, R() * 6, (R() - 0.5) * 0.3, s * (1 + R()), s * 0.6, s); }
    const dm = new InstancedMesh(drum, matShaft, drums.length); drums.forEach((m, i) => dm.setMatrixAt(i, m)); scene.add(shadowy(dm));
    const bg = boxMap(erode(erode(rbox(-0.5, 0.5, -0.5, 0.5, -0.5, 0.5, 0.07, 10), 0.14, 1.7, 5), 0.03, 6, 6), 1.2); // worn edges, chipped faces
    const bm = new InstancedMesh(bg, matCap, blocks.length); blocks.forEach((m, i) => bm.setMatrixAt(i, m)); scene.add(shadowy(bm));
    // small stones and chips lying on the gravel, thickest near us
    const peb = [], pc = new Color();
    for (let k = 0; k < 420; k++) { const d = 3 + Math.pow(R(), 1.6) * 60, a = -0.2 + R() * 1.9, x = camP.x + Math.sin(a) * d, z = camP.z - Math.cos(a) * d, s = 0.03 + Math.pow(R(), 5) * 0.16; if (Math.abs(x) < 12.6 && z > -12.6 && z < 8.4) continue; if (Math.abs(x) < 1.7 && z > 17) continue; put(peb, x, s * 0.12, z, (R() - 0.5) * 0.6, R() * 6, (R() - 0.5) * 0.6, s * (1 + R() * 0.7), s * (0.6 + R() * 0.3), s * (0.8 + R() * 0.5)); }
    const pebG = boxMap(erode(new IcosahedronGeometry(0.5, 1), 0.14, 1.6, 3), 1);
    const pm = new InstancedMesh(pebG, matPeb, peb.length); peb.forEach((m, i) => { pm.setMatrixAt(i, m); const t = 0.6 + R() * 0.25; pm.setColorAt(i, pc.setRGB(t, t * 0.93, t * 0.82)); }); pm.receiveShadow = true; pm.castShadow = true; scene.add(pm);
  }

  // ------------------------------------------------------------------ dry grass, pines and cypresses
  const grassU = { time: { value: 0 } };
  const grass = (() => {
    // cards: three crossed quads per plant, cut out of a drawn texture (dry grass tufts and grey wormwood shrubs)
    const card = (u0, u1, n = 3) => {
      const pos = [], uv = [], nor = [], idx = [];
      for (let k = 0; k < n; k++) {
        const a = k * Math.PI / n, ca = Math.cos(a) * 0.5, sa = Math.sin(a) * 0.5, b = pos.length / 3;
        for (const [t, v] of [[-1, 0], [1, 0], [-1, 1], [1, 1]]) { pos.push(ca * t, v, sa * t); uv.push(t < 0 ? u0 : u1, v); nor.push(ca * t * 0.6, 1, sa * t * 0.6); }
        idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
      }
      const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
      g.setAttribute('normal', new Float32BufferAttribute(nor, 3)); g.setIndex(idx); g.normalizeNormals(); return g;
    };
    const tex = T('plants', () => plantTex(81));
    const m = new MeshStandardMaterial({ map: tex, alphaTest: 0.45, roughness: 0.95, side: DoubleSide });
    m.onBeforeCompile = (sh) => {
      sh.uniforms.time = grassU.time;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float time;')
        .replace('#include <begin_vertex>', `#include <begin_vertex>
          vec3 ip = vec3(instanceMatrix[3][0], instanceMatrix[3][1], instanceMatrix[3][2]);
          float gust = sin(time * 0.6 + ip.x * 0.05) * 0.5 + 0.5;
          float sway = (sin(time * 1.9 + ip.x * 0.7 + ip.z * 0.4) * 0.5 + 0.3 + gust * 0.7) * 0.09;
          transformed.x += sway * uv.y * uv.y; transformed.z += sway * 0.4 * uv.y * uv.y * sin(time * 1.3 + ip.z);`);
      // both faces of a card take the up-facing normal, so a tuft seen from behind is not black
      sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(vNormal);');
    };
    lit(m, 'pers-grass');
    const clumpN = tnoise(5), c = new Color();
    const scatter = (geo, N, sMin, sMax, shrub) => {
      const mesh = new InstancedMesh(geo, m, N); let n = 0, guard = 0;
      while (n < N && guard++ < N * 40) {
        // along the foot of the platform and the piers, around blocks, and in patches on the open terrace near us
        const q = R(); let x, z;
        if (q < 0.25) { const lx = PX0 + R() * 112; if (lx > SX0 - 0.5 && lx < SX1 + 0.5) continue; [x, z] = A(lx, FZ + 0.2 + Math.pow(R(), 2) * 2.5); }
        else if (q < 0.45) { const a = R() * 6.283, d = 12.8 + Math.pow(R(), 2) * 3; x = Math.max(-13.6, Math.min(13.6, Math.cos(a) * d * 1.3)); z = Math.max(-13.6, Math.min(9.4, Math.sin(a) * d * 1.3)); if (Math.abs(x) < 12.9 && z > -12.9 && z < 8.7) continue; }
        else { x = -34 + R() * 84; z = 36 - Math.pow(R(), 0.6) * 70; if (Math.abs(x) < 12.6 && z > -12.6 && z < 8.4) continue; }
        if (clumpN(x * 0.3, z * 0.3) < (shrub ? 0.62 : 0.57) && q >= 0.45) continue;
        if (Math.abs(x - HX) < 2.6 && Math.abs(z - HZ) < 2) continue;
        if (R() < 0.92 && flagAt(x, z)) continue; // grass only in the joints of the paving
        o.position.set(x, 0, z); o.rotation.set((R() - 0.5) * 0.15, R() * Math.PI, (R() - 0.5) * 0.15);
        const s = sMin + Math.pow(R(), 1.5) * (sMax - sMin); o.scale.set(s * (shrub ? 1.4 : 1.7) * (0.8 + R() * 0.4), s, s * (shrub ? 1.4 : 1.7) * (0.8 + R() * 0.4)); o.updateMatrix();
        mesh.setMatrixAt(n, o.matrix); const tn = 0.78 + R() * 0.3; mesh.setColorAt(n, c.setRGB(tn, tn * (0.97 + R() * 0.05), tn * (0.92 + R() * 0.08))); n++;
      }
      mesh.count = n; mesh.instanceMatrix.needsUpdate = true; mesh.receiveShadow = true; scene.add(mesh); return mesh;
    };
    scatter(card(0, 0.5), 3200, 0.14, 0.42, false);
    scatter(card(0.5, 1.0), 170, 0.3, 0.6, true);
    return m;
  })();
  // ------------------------------------------------------------------ light: the sun (or the moon), shadow-mapped
  const sun = new DirectionalLight(0xffffff, 3); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04; sun.shadow.radius = 3;
  const sc = sun.shadow.camera; sc.left = -95; sc.right = 95; sc.top = 95; sc.bottom = -95; sc.near = 1; sc.far = 400;
  sun.target.position.set(60, 0, -30); scene.add(sun, sun.target);
  // Looking east across the terrace toward the mountain: a high sun over the right shoulder (its disc at the top
  // right corner of the sky) lights the faces turned toward us, the lamassu, the relief stair and the rock of Kuh-e
  // Rahmat, as in the classic photographs; shadows fall to the left. The moon at night stands at the same place.
  const SUN_NDC = [0.76, 0.88], KEY_AZ = -100, KEY_EL = 40; // key light: degrees left (+) or right (-) of the view, above the horizon
  const bodyDir = (nx, ny) => fwd.clone().addScaledVector(rgt, nx * Math.tan(MathUtils.degToRad(23)) * 1.6).addScaledVector(upv, ny * Math.tan(MathUtils.degToRad(23))).normalize();
  const sunDay = bodyDir(...SUN_NDC).multiplyScalar(150), sunNight = sunDay.clone(), sunNow = new Vector3(), sunLast = new Vector3(), tmpV = new Vector3();

  // lamps: one in front of each standing column, two at each gate pier, at the stair and the doorways
  for (const [x, z] of [[-3.6, 22], [3.6, 22], [0, 24.5]]) lampsA.world.push(new Vector3(x, 0.4, z));
  lampsA.world.push(new Vector3(HX - 2.4, 0.3, HZ + 2.2), ...[SC0 - 5, SC1 + 5].map((lx) => { const [x, z] = A(lx, FZ + 8); return new Vector3(x, 0.4, z); }));
  lampsB.world.push(new Vector3(78, 0.5, -108), new Vector3(104, 0.5, -108));

  // the lamps themselves: small hot points on the ground with a glow in the dusty air
  const glow = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,240,210,1)'); gr.addColorStop(0.12, 'rgba(255,170,80,0.9)'); gr.addColorStop(0.4, 'rgba(255,110,30,0.22)'); gr.addColorStop(1, 'rgba(255,90,20,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    const pts = [...lampsA.world, ...lampsB.world]; for (const k of ['shaft']) lampOf[k].forEach((l) => { if (l[1] > -100) pts.push(new Vector3(l[0], l[1], l[2])); });
    const pg = new BufferGeometry(); pg.setAttribute('position', new Float32BufferAttribute(pts.flatMap((p) => [p.x, p.y + 0.15, p.z]), 3));
    const m = new PointsMaterial({ map: new CanvasTexture(c), size: 2.6, sizeAttenuation: true, transparent: true, depthWrite: false, blending: AdditiveBlending, opacity: 0, fog: false });
    const P = new Points(pg, m); P.frustumCulled = false; P.renderOrder = 3; scene.add(P); return m;
  })();

  if (/[?&]debug=1/.test(location.search)) window.__persepolis = { scene, sun, lampU, TOMBS, lampsA, lampsB, times: { ...times, total: Math.round(performance.now() - t0) } };
  const camPos = camP.clone(), camLook = camL.clone();
  let shadowFrames = 8; // the first frames always redraw the shadow map
  let lastAspect = 0;
  return {
    camera: { pos: camPos, look: camLook, fov: 46 },
    sky: { ndc: SUN_NDC },
    flock: { yMin: 24, yMax: 40, zMin: -95, zMax: -45 },
    update(t, dt, camera) {
      grassU.time.value = t;
      // a tall narrow screen gets the upright view of the Gate itself, as the classic photographs take it: both
      // bull-men, the piers and a column of the gate's hall against the sky. The sun stays at the same place on
      // screen, so the light is worked out again from the camera actually used.
      const a = camera.aspect, tall = a < 0.8;
      if (tall) { camPos.set(-5.5, 1.8, 38); camLook.set(1.0, 7.8, 12); } else { camPos.copy(camP); camLook.copy(camL); }
      if (a !== lastAspect) {
        lastAspect = a;
        const f = camLook.clone().sub(camPos).normalize(), r = new Vector3().crossVectors(f, new Vector3(0, 1, 0)).normalize(), u = new Vector3().crossVectors(r, f);
        const th = Math.tan(MathUtils.degToRad(46 * (tall ? 1.3 : 1) / 2));
        // by night the light is the moon on screen; by day the sun stands high over the left shoulder of the view,
        // its disc at the top of the sky there, so the rock of the mountain and the stone faces turned toward us are
        // lit from the upper left as in the classic midday photographs, and shadows fall to the right and toward us
        sunNight.copy(f).addScaledVector(r, SUN_NDC[0] * th * a).addScaledVector(u, SUN_NDC[1] * th).normalize().multiplyScalar(150);
        const fh = new Vector3(f.x, 0, f.z).normalize(), rh = new Vector3(r.x, 0, r.z).normalize(), az = MathUtils.degToRad(KEY_AZ), el = MathUtils.degToRad(KEY_EL);
        sunDay.copy(fh).multiplyScalar(Math.cos(az) * Math.cos(el)).addScaledVector(rh, -Math.sin(az) * Math.cos(el)).add(new Vector3(0, Math.sin(el), 0)).normalize().multiplyScalar(150);
        sun.target.position.set(tall ? 10 : 60, 0, tall ? 0 : -30); shadowFrames = 3;
      }
      if (window.__persepolis?.cam) { camPos.fromArray(window.__persepolis.cam[0]); camLook.fromArray(window.__persepolis.cam[1]); }
      camera.updateMatrixWorld();
      const vm = camera.matrixWorldInverse;
      for (const G of [lampsA, lampsB]) G.world.forEach((p, i) => G.view[i].copy(p).applyMatrix4(vm));
      lampU.lampUp.value.set(0, 1, 0).transformDirection(vm);
    },
    applyColors(col, night) {
      // sky fill and bounce from the warm ground; the main key light is replaced by our shadow-casting sun
      lights.hemi.color.copy(col.sky1).lerp(new Color(0xfff4e6), 0.6);
      lights.hemi.groundColor.set(night > 0.5 ? 0x1a1814 : 0xb8a184).lerp(col.hill2, 0.1); // bright bounce off the pale ground
      lights.hemi.intensity = MathUtils.lerp(0.9, 0.2, night);
      lights.back.intensity = MathUtils.lerp(0.35, 0.25, night);
      lights.key.intensity = 0;
      sunNow.lerpVectors(sunDay, sunNight, night);
      sun.position.copy(sun.target.position).add(sunNow);
      sun.color.set(0xfff0dc).lerp(new Color(0x9fb6ff).lerp(col.moon, 0.25), night);
      sun.intensity = MathUtils.lerp(5.0, 0.42, night);
      if (sunLast.distanceToSquared(sunNow) > 1e-4 || shadowFrames > 0) { sunLast.copy(sunNow); renderer.shadowMap.needsUpdate = true; shadowFrames--; }
      lampU.lampK.value = night * night * 4.6; glow.opacity = night * night; glow.visible = night > 0.02;
      scene.fog.density = MathUtils.lerp(0.0017, 0.0015, night);
      mtnMat.color.setRGB(0.9, 0.84, 0.78); hazeU.hazeCol.value.copy(col.sky3).lerp(new Color(0xc9bba6), 0.4 * (1 - night)); hazeU.hazeK.value = MathUtils.lerp(0.00055, 0.0006, night);
      haze.color.copy(col.sky3); haze.opacity = MathUtils.lerp(0.4, 0.25, night);
      tombMat.emissiveIntensity = night * night * 0.28; // the tombs are floodlit at night
      grass.color.setScalar(MathUtils.lerp(1, 0.6, night));
    },
  };
}

export default { id: 'persepolis', label: { province: 'فارس', city: 'مرودشت', place: 'تخت جمشید' }, build };

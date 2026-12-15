// Persepolis (Takht-e Jamshid), Marvdasht, Fars: the Achaemenid terrace under Kuh-e Rahmat. We stand on the lower
// terrace: on the left the Gate of All Nations with its bull-man guardians, on the right the raised Apadana with its
// relief stair (processions in three registers, the lion and bull, stepped merlons) and its tall fluted columns, some
// still carrying their palm-and-volute capitals and double bulls. Farther off: doorway frames of the palaces and the
// field of column bases, then the bare rocky mountain. Warm limestone in low desert sun by day; by night moonlit
// stone with warm floodlights at the column feet, like the real site.
import {
  Vector3, Vector2, Color, Object3D, Mesh, InstancedMesh, InstancedBufferAttribute, PlaneGeometry, BufferGeometry, Float32BufferAttribute, LatheGeometry, IcosahedronGeometry,
  MeshStandardMaterial, MeshBasicMaterial, CanvasTexture, DirectionalLight, FogExp2, PCFShadowMap, BoxGeometry, DoubleSide, MathUtils, Shape, ExtrudeGeometry, RepeatWrapping,
} from 'three';
import { ashlarTex, tombTex, texFrom, limestone, masonry, groundTex, shaftTex, processionTex, stairTex, jambTex, plantTex, tnoise, tfbm } from './persepolis/ptex.js';
import { COL, DRUMS, columnBase, columnShaft, columnCapital, bulls, gatePier, doorway, merlon, merge, mergeC, box, boxMap, place, erode, clean, cyl, rbox } from './persepolis/parts.js';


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
  const lampU = { lampK: { value: 0 }, lampCol: { value: new Color(1.0, 0.6, 0.3) }, lampUp: { value: new Vector3(0, 1, 0) } };
  const group = (n) => ({ n, world: [], view: Array.from({ length: n }, () => new Vector3(0, -1e4, 0)) });
  const lampsA = group(6), lampsB = group(2);
  const LAMP_FN = `uniform float lampK; uniform vec3 lampCol; uniform vec3 lampUp;
    // k2: how fast the light falls off; beam 1: a narrow upward floodlight (the columns), 0: a wide lamp in a pool
    vec3 lampAt(vec3 lp, vec3 P, vec3 N, float k2, float beam) {
      vec3 L = lp - P; float d2 = dot(L, L); L *= inversesqrt(d2);
      float c = dot(-L, lampUp), up = mix(0.12 + 0.88 * smoothstep(0.0, 0.85, c), smoothstep(0.55, 0.97, c), beam);
      return vec3(max(dot(N, L), 0.0) * up / (1.0 + d2 * k2 + d2 * d2 * k2 * k2 * 0.15));
    }`;
  const lit = (m, mode = 'A') => {
    const prev = m.onBeforeCompile, grp = mode === 'B' ? lampsB : lampsA;
    m.onBeforeCompile = (sh, r) => {
      if (prev) prev(sh, r);
      Object.assign(sh.uniforms, lampU);
      let decl = LAMP_FN, body;
      if (mode === 'inst') {
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aLamp; varying vec3 vLamp;')
          .replace('#include <project_vertex>', '#include <project_vertex>\nvLamp = (viewMatrix * vec4(aLamp, 1.0)).xyz;');
        decl += '\nvarying vec3 vLamp;'; body = 'acc = lampAt(vLamp, P, normal, 0.0016, 1.0) * 0.75;';
      } else {
        sh.uniforms.lampPos = { value: grp.view };
        decl += `\nuniform vec3 lampPos[${grp.n}];`; body = `for (int i = 0; i < ${grp.n}; i++) acc += lampAt(lampPos[i], P, normal, ${mode === 'B' ? '0.012' : '0.11'}, 0.0) * ${mode === 'B' ? '1.4' : '1.35'};`;
      }
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + decl)
        .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        if (lampK > 0.001) { vec3 P = -vViewPosition, acc = vec3(0.0); ${body}
          reflectedLight.directDiffuse += material.diffuseColor * lampCol * acc * lampK; }`);
    };
    const key = 'pers-' + mode; m.customProgramCacheKey = () => key;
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
  const matGround = stoneMat({ map: rep(grd.map, 1, 1), normalMap: rep(grd.normalMap, 1, 1), roughnessMap: rep(grd.roughnessMap, 1, 1), vertexColors: true });
  matGround.normalScale.set(0.9, 0.9);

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
  hazeU.rockN = { value: rockN };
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
      float bf = fract((vWp.y + vWp.x * 0.05 + (n2 - 0.5) * 4.0) / 3.6);
      float vein = smoothstep(0.035, 0.0, abs(n4 - 0.5)) * smoothstep(0.45, 0.6, n1);
      float streak = smoothstep(0.5, 0.75, texture2D(rockN, vec2(vWp.x / 9.0 + vWp.z / 17.0, vWp.y / 90.0)).r) * cliff;
      float k = mix(1.04, 0.78, cliff) * (0.84 + 0.32 * n2) * (0.94 + 0.12 * n4);
      k *= 1.0 - 0.4 * smoothstep(0.7, 0.78, fract(n4 * 7.0 + n2 * 3.0) * n4 + 0.3) * (1.0 - cliff) * smoothstep(8.0, 30.0, vWp.y); // dark scrub
      k *= 1.0 - 0.32 * streak; k *= 0.82 + 0.18 * smoothstep(0.0, 0.3, bf);
      diffuseColor.rgb *= k * mix(vec3(1.0), vec3(1.07, 0.93, 0.86), smoothstep(0.45, 0.7, n1));
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62, 0.58, 0.52), vein * 0.6);`)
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
        float bed = fract((p.y + p.x * 0.05 + (a - 0.5) * 4.0) / 3.6);
        return terr(a, 5.0, 0.72) * 5.0 + terr(b, 4.0, 0.6) * 1.5 * (1.0 - smoothstep(250.0, 500.0, dist)) + (smoothstep(0.0, 0.25, bed) - bed * 0.3) * 1.2 * (1.0 - smoothstep(200.0, 420.0, dist));
      }
      float rockH(vec3 p, vec3 w, float dist) { return rockHn(p, TR(p, w, 13.0), TR(p + 31.0, w, 4.5), dist); }`)
      .replace('#include <fog_fragment>', `{ float d = length(vWp - cameraPosition);
        float hz = (1.0 - exp(-d * hazeK)) * mix(1.0, 0.55, smoothstep(0.0, 260.0, vWp.y));
        gl_FragColor.rgb = mix(gl_FragColor.rgb, hazeCol, clamp(hz, 0.0, 0.7)); }
        #include <fog_fragment>`);
  };
  let mtnH = null; // the mountain's height grid, for placing the tombs on it
  const TOMBS = [{ x: -46, y: 34 }, { x: 26, y: 40 }];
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
      let h = crest * rise * (0.82 + 0.3 * spur) - Math.pow(gul, 5) * 34 * Math.sin(Math.PI * Math.min(1, t * 1.1));
      // bedding: the slope weathers into ledges, the layers dipping a little toward +x
      const dip = h + x * 0.05, step = 11, f = dip / step - Math.floor(dip / step);
      const ledge = (f * f * (3 - 2 * f) - 0.5) * step * 0.3 * MathUtils.smoothstep(0.04, 0.2, t) * (0.5 + spur);
      const crags = ((ridged(u + 0.37, v * 1.6, 140, 3) - 0.2) * 30 + Math.pow(ridged(u * 1.7 + 0.11, v * 2.4, 260, 2), 2) * 22 + Math.pow(ridged(u * 3.1 + 0.5, v * 4.2, 520, 2), 3) * 9) * MathUtils.smoothstep(0.02, 0.22, t);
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
      let r = 0.61, gg = 0.56, b = 0.5;                                     // warm tan limestone, as the tomb cliffs show it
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
  tombMat.normalScale.set(1.4, 1.4);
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
  const PY = 2.6, FZ = -8, PX0 = -7, PX1 = 110, PZ1 = -125;
  {
    const plat = boxMap(box(PX1 - PX0, PY, FZ - PZ1, [(PX0 + PX1) / 2, PY / 2, (FZ + PZ1) / 2]), 8, [0.3, 0.1]);
    scene.add(shadowy(new Mesh(plat, matWall)));
    // its paved top
    const top = new PlaneGeometry(PX1 - PX0, FZ - PZ1, 40, 40); top.rotateX(-Math.PI / 2); top.translate((PX0 + PX1) / 2, PY + 0.01, (FZ + PZ1) / 2);
    const uv = top.attributes.uv, tp = top.attributes.position, c = [];
    for (let i = 0; i < uv.count; i++) { uv.setXY(i, tp.getX(i) / 14 + 0.37, tp.getZ(i) / 14); c.push(1, 1, 1); }
    top.setAttribute('color', new Float32BufferAttribute(c, 3));
    const tm = new Mesh(top, matGround); tm.receiveShadow = true; scene.add(tm);
  }
  // the north facade: three registers of delegations, a band of rosettes, merlons along the edge
  const proc = T('proc', () => processionTex(4096, 512, 26, 31));
  const matRelief = stoneMat({ map: rep(lime.map, 26 / 3, 2.6 / 3), normalMap: proc.normalMap, roughnessMap: rep(lime.roughnessMap, 26 / 3, 1) });
  matRelief.normalMap.wrapS = RepeatWrapping; matRelief.normalScale.set(1.3, 1.3);
  const SX0 = 4, SX1 = 22, SC0 = 9.5, SC1 = 16.5; // stair from SX0 to SX1, the central projection SC0..SC1
  {
    const faces = [];
    const face = (x0, x1, y0, y1, z) => { const g = new PlaneGeometry(x1 - x0, y1 - y0); g.translate((x0 + x1) / 2, (y0 + y1) / 2, z); const uv = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, (p.getX(i) - PX0) / 26, (p.getY(i) - y0) / (y1 - y0)); return g; };
    faces.push(face(PX0, SX0, 0, PY, FZ + 0.02), face(SX1, PX1, 0, PY, FZ + 0.02));
    const fm = new Mesh(merge(faces), matRelief); fm.receiveShadow = true; scene.add(fm);
    // the cornice above the reliefs and the merlons on it
    scene.add(shadowy(new Mesh(boxMap(merge([box(SX0 - PX0, 0.22, 0.5, [(PX0 + SX0) / 2, PY + 0.11, FZ - 0.15]), box(PX1 - SX1, 0.22, 0.5, [(SX1 + PX1) / 2, PY + 0.11, FZ - 0.15])]), 3), matBase)));
  }
  // the double stair: two flights rising toward the central projection, each behind a sloping parapet carved with
  // guards climbing and the lion and bull
  const stairT = T('stair', () => stairTex(2048, 512, 47));
  const matStair = stoneMat({ map: rep(lime.map, 2, 1), normalMap: stairT.normalMap, roughnessMap: rep(lime.roughnessMap, 2, 1) });
  matStair.normalScale.set(1.3, 1.3);
  const merlonG = merlon(0.85, 1.0, 0.42), merlonAt = [];
  for (let x = PX0 + 0.6; x < SX0 - 0.4; x += 1.05) merlonAt.push([x, PY + 0.22, FZ - 0.15]);
  for (let x = SX1 + 0.5; x < PX1; x += 1.05) merlonAt.push([x, PY + 0.22, FZ - 0.15]);
  {
    const S = [], P = [];
    const PZ = FZ + 3.6; // parapet front plane
    // the central projection, rising a metre above the platform
    S.push(boxMap(box(SC1 - SC0, PY + 1.0, 3.8, [(SC0 + SC1) / 2, (PY + 1.0) / 2, FZ + 1.9]), 4));
    for (let x = SC0 + 0.5; x < SC1 - 0.3; x += 1.05) merlonAt.push([x, PY + 1.0, FZ + 3.0]);
    for (const side of [-1, 1]) {
      const xo = side < 0 ? SX0 : SX1, xi = side < 0 ? SC0 : SC1, L = Math.abs(xi - xo), steps = 22;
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
    scene.add(shadowy(new Mesh(merge(S), matWall)));
    scene.add(shadowy(new Mesh(merge(P.map(clean)), matStair)));
    // the guards facing each other on the central panel
    const cp = new PlaneGeometry(SC1 - SC0 - 0.4, PY + 0.8); cp.translate((SC0 + SC1) / 2, (PY + 0.8) / 2 + 0.1, FZ + 3.82);
    const cpu = cp.attributes.uv; for (let i = 0; i < cpu.count; i++) cpu.setXY(i, cpu.getX(i) * 0.27 + 0.4, cpu.getY(i));
    scene.add(new Mesh(cp, matRelief));
  }
  {
    const mm = new InstancedMesh(merlonG, matBase, merlonAt.length), o = new Object3D();
    merlonAt.forEach(([x, y, z], i) => { o.position.set(x, y, z); o.rotation.set(0, 0, (R() - 0.5) * 0.03); const s = R() < 0.2 ? 0.55 + R() * 0.3 : 1; o.scale.set(1, s, 1); o.updateMatrix(); mm.setMatrixAt(i, o.matrix); });
    scene.add(shadowy(mm));
  }

  // columns: the Apadana's 6×6 hall and its porticoes on the platform, the Gate's own, and a few elsewhere
  const cols = []; // { x, y, z, kind: 'full'|'cap'|'shaft'|'stump'|'base', h (shaft fraction), rot }
  const camP = new Vector3(0, 3.4, 32), camL = new Vector3(3, 9, -40);
  const fwd = camL.clone().sub(camP).normalize(), rgt = new Vector3().crossVectors(fwd, new Vector3(0, 1, 0)).normalize(), upv = new Vector3().crossVectors(rgt, fwd);
  const ndc = (x, y, z) => { const d = new Vector3(x, y, z).sub(camP); const zf = d.dot(fwd); return [d.dot(rgt) / zf / (Math.tan(MathUtils.degToRad(21)) * 1.6), d.dot(upv) / zf / Math.tan(MathUtils.degToRad(21))]; };
  const FIX = { '2,0': 'full', '3,0': 'shaft', '4,0': 'cap', '1,1': 'cap', '3,1': 'full', '2,2': 'shaft', '4,2': 'cap', '3,4': 'full', '5,3': 'shaft', '4,5': 'cap', '2,5': 'shaft', '5,1': 'shaft' };
  for (let j = 0; j < 6; j++) for (let k = 0; k < 6; k++) {
    const x = 2.5 + j * 8.7, z = -22 - k * 8.7;
    const top = ndc(x, PY + 21, z), nearMoon = Math.abs(top[0]) < 0.26 && top[1] > -0.05;
    let kind = FIX[`${j},${k}`];
    if (!kind) { const q = R(); kind = q < 0.7 ? 'base' : 'stump'; }
    if (nearMoon && !['base', 'stump'].includes(kind)) kind = 'stump';
    cols.push({ x: x + (R() - 0.5) * 0.1, y: PY, z, kind });
  }
  // the north portico: two rows of six in front of the hall
  for (let j = 0; j < 6; j++) for (let k = 0; k < 2; k++) {
    const x = 2.5 + j * 8.7, z = FZ - 3.2 - k * 0; if (k) continue;
    const q = R(); const kind = j === 0 ? 'base' : j === 1 ? 'stump' : q < 0.5 ? 'base' : 'stump';
    cols.push({ x, y: PY, z: z - 0.4, kind });
  }
  // gate of all nations (centre, rotation); its hall's four columns behind the piers
  const GX = -12, GZ = 0, GR = 0.97;
  const gateLocal = (lx, lz) => [GX + lx * Math.cos(GR) + lz * Math.sin(GR), GZ - lx * Math.sin(GR) + lz * Math.cos(GR)];
  for (const [lx, lz, kind] of [[-4.8, -9, 'cap'], [4.8, -9, 'shaft'], [-4.8, -18, 'stump'], [4.8, -18, 'base']]) { const [x, z] = gateLocal(lx, lz); cols.push({ x, y: 0, z, kind, gate: true }); }
  // the hall of a hundred columns, far left: a field of bases and stumps
  for (let j = 0; j < 6; j++) for (let k = 0; k < 5; k++) { const x = -78 + j * 8, z = -70 - k * 8; const q = R(); cols.push({ x, y: 0, z, kind: q < 0.7 ? 'base' : 'stump', small: true }); }

  // instancing
  const geoBase = columnBase(), geoShaft = columnShaft(), geoCap = columnCapital(), geoBull = T('bulls', bulls);
  const kinds = { base: [], shaft: [], cap: [], bull: [] }, lampOf = { base: [], shaft: [], cap: [], bull: [] };
  const o = new Object3D();
  const camDir = (x, z, k) => { const d = new Vector2(camP.x - x, camP.z - z).normalize(); return [x + d.x * k, z + d.y * k]; };
  for (const c of cols) {
    const rot = R() * Math.PI * 2, s = c.gate ? 0.82 : c.small ? 0.8 : 1;
    o.rotation.set(0, rot, 0); o.scale.setScalar(s);
    o.position.set(c.x, c.y, c.z); o.updateMatrix(); kinds.base.push(o.matrix.clone());
    let sh = 0;
    if (c.kind === 'stump') sh = DRUMS[Math.floor(R() * 3)] + 0.004;
    else if (c.kind === 'shaft') sh = 0.7 + R() * 0.3;
    else if (c.kind === 'cap' || c.kind === 'full') sh = 1;
    if (sh > 0) { o.position.set(c.x, c.y + COL.base * s, c.z); o.scale.set(s, s * sh, s); o.updateMatrix(); kinds.shaft.push(o.matrix.clone()); c.top = c.y + (COL.base + COL.shaft * sh) * s; }
    if (c.kind === 'cap' || c.kind === 'full') {
      o.scale.setScalar(s); o.position.set(c.x, c.top, c.z); o.updateMatrix(); kinds.cap.push(o.matrix.clone());
      c.top += COL.cap * s;
      if (c.kind === 'full') { o.position.set(c.x, c.top, c.z); o.rotation.set(0, (R() < 0.5 ? 0 : Math.PI / 2) + 0.35 + R() * 0.3, 0); o.updateMatrix(); kinds.bull.push(o.matrix.clone()); }
    }
    c.standing = sh > 0.5;
    // as at the real site only some columns get a floodlight: those still crowned with a capital, and the gate's
    const [lx, lz] = camDir(c.x, c.z, 3.2), lamp = c.standing && (c.kind === 'full' || c.kind === 'cap' || c.gate) ? [lx, c.y + 0.3, lz] : [0, -1e4, 0];
    for (const k of ['base', 'shaft', 'cap', 'bull']) while (lampOf[k].length < kinds[k].length) lampOf[k].push(lamp);
  }
  const tint = new Color();
  const inst = (geo, mat, list, lamps, vary = 0.06) => {
    geo.setAttribute('aLamp', new InstancedBufferAttribute(new Float32Array(lamps.flat()), 3));
    const m = new InstancedMesh(geo, mat, list.length);
    list.forEach((mx, i) => { m.setMatrixAt(i, mx); tint.setRGB(1, 1, 1).multiplyScalar(1 - vary + R() * vary * 2); tint.g *= 0.99 + R() * 0.02; m.setColorAt(i, tint); });
    m.instanceMatrix.needsUpdate = true; return shadowy(m);
  };
  const geoBullFree = geoBull.clone();
  scene.add(inst(geoBase, mBase('inst'), kinds.base, lampOf.base), inst(geoShaft, mShaft('inst'), kinds.shaft, lampOf.shaft), inst(geoCap, mCap('inst'), kinds.cap, lampOf.cap), inst(geoBull, mBull('inst'), kinds.bull, lampOf.bull));

  // a fallen double-bull capital, set up on a low plinth in the court the way visitors meet it
  const HX = 9, HZ = 11, HR = 0.42;
  let flagAt = () => false; // is there a paving slab here (set once the paving is laid)
  {
    const ped = boxMap(merge([box(3.6, 0.9, 2.0, [0, 0.45, 0]), box(3.9, 0.2, 2.3, [0, 0.1, 0])]), 2);
    const bull = geoBullFree; bull.translate(0, 0.9, 0);
    for (const g of [ped, bull]) { g.rotateY(HR); g.translate(HX, 0, HZ); }
    scene.add(shadowy(new Mesh(ped, matCap)), shadowy(new Mesh(bull, matBull)));
  }

  // ------------------------------------------------------------------ the Gate of All Nations
  const matWing = stoneMat({ map: rep(lime.map, 1, 1), normalMap: rep(lime.normalMap, 1, 1), roughness: 0.9 });
  matWing.normalScale.set(0.22, 0.22);
  {
    const right = T('lamassu', () => gatePier(1)), left = T('pier2', () => gatePier(2));
    const mirror = (g) => { g.scale(-1, 1, 1); const ix = g.index; for (let i = 0; i < ix.count; i += 3) { const a = ix.getX(i + 1); ix.setX(i + 1, ix.getX(i + 2)); ix.setX(i + 2, a); } g.computeVertexNormals(); return g; };
    // right pier: inner face toward -x at x=+2; left pier mirrored, inner face toward +x at x=-2
    for (const k of ['stone', 'plinth', 'body', 'wing']) { right[k].translate(2.0, 0, 0); mirror(left[k]); left[k].translate(-2.0, 0, 0); }
    const stoneG = mergeC([right.stone, left.stone]), plinthG = mergeC([right.plinth, left.plinth]), bodyG = merge([right.body, left.body]), wingG = merge([right.wing, left.wing]);
    for (const g of [stoneG, plinthG, bodyG, wingG]) { g.rotateY(GR); g.translate(GX, 0, GZ); }
    // the gate's stone: grey limestone, darker and cooler than the terrace's, honey where the crust has flaked
    const ash = T('ashlar', () => ashlarTex(512, 6, 201));
    const matGate = stoneMat({ map: ash.map, normalMap: ash.normalMap, roughnessMap: ash.roughnessMap, vertexColors: true });
    scene.add(shadowy(new Mesh(stoneG, matGate)), shadowy(new Mesh(plinthG, matGate)), shadowy(new Mesh(bodyG, matBull)), shadowy(new Mesh(wingG, matWing)));
    // the threshold between the piers
    const th = box(4.0, 0.25, 6, [0, 0.12, 0]); th.rotateY(GR); th.translate(GX, 0, GZ); scene.add(shadowy(new Mesh(boxMap(th, 2), matBase)));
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
            o.position.set(wx, 0.0 + sunk + R() * 0.03, wzz); o.rotation.set((R() - 0.5) * 0.03, rot + (R() - 0.5) * 0.03, (R() - 0.5) * 0.03);
            o.scale.set(lx - 0.04 - R() * 0.06, 0.24, wz - 0.04 - R() * 0.06); o.updateMatrix(); slabs.push(o.matrix.clone());
            const t = 0.7 + R() * 0.16; tones.push([t, t * (0.95 + R() * 0.03), t * (0.88 + R() * 0.05)]);
          }
          x += lx;
        }
        z += wz;
      }
    };
    // the gate's hall floor and the apron in front of it (gate frame: x across the passage, z out of the gate)
    const plinthAt = (x, z) => Math.abs(Math.abs(x) - 2.0 - 0.7) < 1.8 && z > -4.2 && z < 4.6;
    pave(GX, GZ, GR, -9, 9, -16, 9, (x, z) => plinthAt(x, z) ? 0 : Math.abs(x) < 1.9 && z > -5 && z < 5 ? 0.97 : 0.95 - Math.hypot(x / 9, (z + 3) / 12) * 0.5);
    // round the bull capital on its plinth
    pave(HX, HZ, HR, -3.6, 3.6, -2.8, 2.8, (x, z) => Math.abs(x) < 2.05 && Math.abs(z) < 1.25 ? 0 : 0.75);
    // the foot of the Apadana stair
    pave(0, 0, 0, SX0 - 3, SX1 + 3, FZ + 3.8, FZ + 9, (x, z) => 0.85 - (z - FZ - 3.8) * 0.1);
    const sg = boxMap(erode(rbox(-0.5, 0.5, -0.5, 0.5, -0.5, 0.5, 0.06, 7), 0.012, 3.0, 12), 1.4);
    // wear: the top dished a little toward the middle
    const sp = sg.attributes.position; for (let i = 0; i < sp.count; i++) if (sp.getY(i) > 0.3) sp.setY(i, sp.getY(i) - 0.035 * (1 - Math.min(1, Math.hypot(sp.getX(i), sp.getZ(i)) * 2)));
    sg.computeVertexNormals();
    const matFlag = stoneMat({ map: rep(lime.map, 1, 1), normalMap: rep(lime.normalMap, 1, 1), roughnessMap: rep(lime.roughnessMap, 1, 1) });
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
    // the Tachara on its own higher terrace, centre-far
    const TY = PY + 2.2;
    scene.add(shadowy(new Mesh(boxMap(box(44, TY, 30, [-12, TY / 2, -150]), 8, [0.5, 0.2]), matWall)));
    [[-28, -138, 0, { lintel: true }], [-20, -138, 0, { lintel: true }], [-10, -138, 0, { lintel: false, broken: 1 }], [-2, -138, 0, { lintel: true, h: 5.2 }],
      [-24, -152, 0, { lintel: true }], [-14, -150, Math.PI / 2, { lintel: true }], [-4, -155, 0, { lintel: false }]].forEach(([x, z, ry, oo]) => door(x, z, ry, { ...oo, y: TY }));
    // the hall of a hundred columns' doorways, far left
    [[-82, -62, 0, { lintel: false, h: 6 }], [-66, -62, 0, { lintel: true, h: 6 }], [-50, -62, 0, { lintel: false, broken: 2, h: 6 }], [-88, -96, Math.PI / 2, { lintel: true, h: 6 }]].forEach(([x, z, ry, oo]) => door(x, z, ry, oo));
    scene.add(shadowy(new Mesh(merge(J), matDoor)));
    if (C.length) scene.add(shadowy(new Mesh(merge(C), matDoor)));
  }

  // ------------------------------------------------------------------ rubble: fallen drums and blocks
  {
    const drum = merge([columnShaft(1.15), cyl([0, 0.001, 0], [0, 1.149, 0], 0.765, 0.765, 32)]); // closed ends, not a hollow tube
    const drums = [], blocks = [];
    const put = (list, x, y, z, rx, ry, rz, sx, sy, sz) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.scale.set(sx, sy, sz); o.updateMatrix(); list.push(o.matrix.clone()); };
    for (let k = 0; k < 14; k++) { const x = -4 + R() * 60, z = -12 - R() * 70; put(drums, x, PY + 0.72, z, 0, R() * 6, Math.PI / 2, 0.95, 1, 0.95); }
    for (let k = 0; k < 8; k++) { const x = -30 + R() * 25, z = 6 - R() * 40; if (Math.hypot(x - GX, z - GZ) < 7) continue; put(drums, x, 0.7, z, 0, R() * 6, Math.PI / 2, 0.9, 1, 0.9); }
    for (let k = 0; k < 60; k++) { const x = -40 + R() * 40, z = 14 - R() * 70, s = 0.5 + R() * 1.4; put(blocks, x, s * 0.35, z, (R() - 0.5) * 0.2, R() * 6, (R() - 0.5) * 0.2, s * (1 + R()), s * 0.7, s); }
    for (let k = 0; k < 26; k++) { const x = PX0 + R() * 70, z = FZ + 1.5 + R() * 4, s = 0.4 + R() * 0.8; if (x > SX0 - 1 && x < SX1 + 1) continue; put(blocks, x, s * 0.3, z, (R() - 0.5) * 0.3, R() * 6, (R() - 0.5) * 0.3, s * (1 + R()), s * 0.6, s); }
    const dm = new InstancedMesh(drum, matShaft, drums.length); drums.forEach((m, i) => dm.setMatrixAt(i, m)); scene.add(shadowy(dm));
    const bg = boxMap(erode(rbox(-0.5, 0.5, -0.5, 0.5, -0.5, 0.5, 0.04, 8), 0.05, 4.5, 5), 1.2); // worn edges, chipped faces
    const bm = new InstancedMesh(bg, matCap, blocks.length); blocks.forEach((m, i) => bm.setMatrixAt(i, m)); scene.add(shadowy(bm));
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
        if (q < 0.25) { x = PX0 + R() * 60; z = FZ + 0.2 + Math.pow(R(), 2) * 2.5; }
        else if (q < 0.4) { x = GX - 9 + R() * 18; z = GZ - 8 + R() * 16; }
        else { x = -45 + R() * 80; z = 52 - Math.pow(R(), 0.6) * 66; }
        if (clumpN(x * 0.3, z * 0.3) < (shrub ? 0.6 : 0.52) && q >= 0.25) continue;
        if (x > SX0 - 0.5 && x < SX1 + 0.5 && z > FZ && z < FZ + 4.2) continue;
        if (Math.abs(x - HX) < 2.6 && Math.abs(z - HZ) < 2) continue;
        if (R() < 0.92 && flagAt(x, z)) continue; // grass only in the joints of the paving
        o.position.set(x, 0, z); o.rotation.set((R() - 0.5) * 0.15, R() * Math.PI, (R() - 0.5) * 0.15);
        const s = sMin + Math.pow(R(), 1.5) * (sMax - sMin); o.scale.set(s * (shrub ? 1.4 : 1.7) * (0.8 + R() * 0.4), s, s * (shrub ? 1.4 : 1.7) * (0.8 + R() * 0.4)); o.updateMatrix();
        mesh.setMatrixAt(n, o.matrix); const tn = 0.78 + R() * 0.3; mesh.setColorAt(n, c.setRGB(tn, tn * (0.97 + R() * 0.05), tn * (0.92 + R() * 0.08))); n++;
      }
      mesh.count = n; mesh.instanceMatrix.needsUpdate = true; mesh.receiveShadow = true; scene.add(mesh); return mesh;
    };
    scatter(card(0, 0.5), 6500, 0.16, 0.48, false);
    scatter(card(0.5, 1.0), 260, 0.3, 0.6, true);
    return m;
  })();
  const treeMat = new MeshStandardMaterial({ color: 0x3f4a2c, roughness: 0.95, flatShading: true });
  const trunkMat = new MeshStandardMaterial({ color: 0x5a4a3a, roughness: 1 });
  {
    // Eldar pines: a trunk and a lumpy, open crown
    const crown = [], trunk = [];
    const r2 = rng(33);
    // many flattened clumps of needles on spreading branches, thinning toward the top
    for (let k = 0; k < 34; k++) {
      const ic = new IcosahedronGeometry(1, 1); erode(ic, 0.5, 2.2, 40 + k);
      const y = 3.6 + Math.pow(r2(), 0.8) * 6.2, spread = 2.9 * (1 - (y - 3.6) / 7.5) + 0.4, a = r2() * 6.28, rr = Math.sqrt(r2()) * spread;
      const sz = 0.6 + r2() * 0.7;
      crown.push(place(ic, { p: [Math.cos(a) * rr, y, Math.sin(a) * rr], s: [sz * 1.3, sz * 0.6, sz * 1.3] }));
      if (rr > 1.2 && k % 2) trunk.push(cyl([0.2, y - 0.8, 0], [Math.cos(a) * rr * 0.8, y - 0.1, Math.sin(a) * rr * 0.8], 0.09, 0.04, 5));
    }
    trunk.push(cyl([0, 0, 0], [0.35, 8.8, 0.1], 0.3, 0.1, 8));
    const crownG = merge(crown), trunkG = merge(trunk);
    const spots = [[-31, -22, 1.1], [-38, -34, 1.3], [-27, -40, 0.9], [-46, -18, 1.2], [-52, -45, 1.4], [62, -6, 1.2], [74, -16, 1.4], [-22, -60, 1.0]];
    const cm = new InstancedMesh(crownG, treeMat, spots.length), tm = new InstancedMesh(trunkG, trunkMat, spots.length);
    spots.forEach(([x, z, s], i) => { o.position.set(x, x > 0 ? PY : 0, z); o.rotation.set(0, i * 2.1, 0); o.scale.set(s, s * (0.9 + (i % 3) * 0.1), s); o.updateMatrix(); cm.setMatrixAt(i, o.matrix); tm.setMatrixAt(i, o.matrix); });
    scene.add(shadowy(cm), shadowy(tm));
    // cypresses
    const prof = []; for (let i = 0; i <= 16; i++) { const t = i / 16; prof.push(new Vector2(Math.max(0.001, Math.sin(Math.pow(t, 0.75) * Math.PI) * 0.75 * (1 - t * 0.35)), t * 9)); }
    const cg = new LatheGeometry(prof, 10); erode(cg, 0.25, 1.2, 8);
    const cyp = [[-19, -30], [-17, -36], [58, -30], [66, -40], [-60, -50]];
    const ym = new InstancedMesh(clean(cg), treeMat, cyp.length);
    cyp.forEach(([x, z], i) => { o.position.set(x, x > 0 ? PY : 0, z); o.rotation.set(0, i, 0); o.scale.setScalar(0.9 + (i % 3) * 0.15); o.updateMatrix(); ym.setMatrixAt(i, o.matrix); });
    scene.add(shadowy(ym));
  }

  // ------------------------------------------------------------------ light: the sun (or the moon), shadow-mapped
  const sun = new DirectionalLight(0xffffff, 3); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04; sun.shadow.radius = 3;
  const sc = sun.shadow.camera; sc.left = -95; sc.right = 95; sc.top = 95; sc.bottom = -95; sc.near = 1; sc.far = 400;
  sun.target.position.set(10, 0, -45); scene.add(sun, sun.target);
  // Looking east across the terrace toward the mountain: a high sun over the right shoulder (its disc at the top
  // right corner of the sky) lights the faces turned toward us, the lamassu, the relief stair and the rock of Kuh-e
  // Rahmat, as in the classic photographs; shadows fall to the left. The moon at night stands at the same place.
  const SUN_NDC = [0.9, 0.88], KEY_AZ = -110, KEY_EL = 45; // key light: degrees left (+) or right (-) of the view, above the horizon
  const bodyDir = (nx, ny) => fwd.clone().addScaledVector(rgt, nx * Math.tan(MathUtils.degToRad(21)) * 1.6).addScaledVector(upv, ny * Math.tan(MathUtils.degToRad(21))).normalize();
  const sunDay = bodyDir(...SUN_NDC).multiplyScalar(150), sunNight = sunDay.clone(), sunNow = new Vector3(), sunLast = new Vector3(), tmpV = new Vector3();

  // lamps: one in front of each standing column, two at each gate pier, at the stair and the doorways
  for (const [lx, lz] of [[-3.2, 6], [3.2, 6], [-1, 9]]) { const [x, z] = gateLocal(lx, lz); lampsA.world.push(new Vector3(x, 0.4, z)); }
  lampsA.world.push(new Vector3(HX - 1.2, 0.3, HZ + 2.8), new Vector3(SC0 - 2, 0.4, FZ + 6.5), new Vector3(SC1 + 2, 0.4, FZ + 6.5));
  lampsB.world.push(new Vector3(-24, PY + 2.6, -133), new Vector3(-6, PY + 2.6, -133));

  if (/[?&]debug=1/.test(location.search)) window.__persepolis = { scene, sun, lampU, lampsA, lampsB, times: { ...times, total: Math.round(performance.now() - t0) } };
  const camPos = camP.clone(), camLook = camL.clone();
  let shadowFrames = 8; // the first frames always redraw the shadow map
  let lastAspect = 0;
  return {
    camera: { pos: camPos, look: camLook, fov: 42 },
    sky: { ndc: SUN_NDC },
    flock: { yMin: 24, yMax: 40, zMin: -95, zMax: -45 },
    update(t, dt, camera) {
      grassU.time.value = t;
      // a tall narrow screen gets the upright view of the Gate itself, as the classic photographs take it: both
      // bull-men, the piers and a column of the gate's hall against the sky. The sun stays at the same place on
      // screen, so the light is worked out again from the camera actually used.
      const a = camera.aspect, tall = a < 0.8;
      if (tall) { camPos.set(6, 1.8, 20); camLook.set(-12, 7.5, 0); } else { camPos.copy(camP); camLook.copy(camL); }
      if (a !== lastAspect) {
        lastAspect = a;
        const f = camLook.clone().sub(camPos).normalize(), r = new Vector3().crossVectors(f, new Vector3(0, 1, 0)).normalize(), u = new Vector3().crossVectors(r, f);
        const th = Math.tan(MathUtils.degToRad(42 * (tall ? 1.3 : 1) / 2));
        // by night the light is the moon on screen; by day the sun stands high over the left shoulder of the view,
        // its disc at the top of the sky there, so the rock of the mountain and the stone faces turned toward us are
        // lit from the upper left as in the classic midday photographs, and shadows fall to the right and toward us
        sunNight.copy(f).addScaledVector(r, SUN_NDC[0] * th * a).addScaledVector(u, SUN_NDC[1] * th).normalize().multiplyScalar(150);
        const fh = new Vector3(f.x, 0, f.z).normalize(), rh = new Vector3(r.x, 0, r.z).normalize(), az = MathUtils.degToRad(KEY_AZ), el = MathUtils.degToRad(KEY_EL);
        sunDay.copy(fh).multiplyScalar(Math.cos(az) * Math.cos(el)).addScaledVector(rh, -Math.sin(az) * Math.cos(el)).add(new Vector3(0, Math.sin(el), 0)).normalize().multiplyScalar(150);
        sun.target.position.set(tall ? -8 : 10, 0, tall ? -10 : -45); shadowFrames = 3;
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
      lights.hemi.groundColor.set(night > 0.5 ? 0x1a1814 : 0xd2b088).lerp(col.hill2, 0.12); // bright bounce off the pale ground
      lights.hemi.intensity = MathUtils.lerp(1.25, 0.2, night);
      lights.back.intensity = MathUtils.lerp(0.35, 0.25, night);
      lights.key.intensity = 0;
      sunNow.lerpVectors(sunDay, sunNight, night);
      sun.position.copy(sun.target.position).add(sunNow);
      sun.color.set(0xfff0dc).lerp(new Color(0x9fb6ff).lerp(col.moon, 0.25), night);
      sun.intensity = MathUtils.lerp(4.4, 0.42, night);
      if (sunLast.distanceToSquared(sunNow) > 1e-4 || shadowFrames > 0) { sunLast.copy(sunNow); renderer.shadowMap.needsUpdate = true; shadowFrames--; }
      lampU.lampK.value = night * night * 6.0;
      scene.fog.density = MathUtils.lerp(0.0011, 0.0015, night);
      mtnMat.color.set(0xffffff); hazeU.hazeCol.value.copy(col.sky3).lerp(new Color(0xc9bba6), 0.4 * (1 - night)); hazeU.hazeK.value = MathUtils.lerp(0.00034, 0.0006, night);
      haze.color.copy(col.sky3); haze.opacity = MathUtils.lerp(0.4, 0.25, night);
      treeMat.color.set(night > 0.5 ? 0x1d2418 : 0x3a4428);
      tombMat.emissiveIntensity = night * night * 0.28; // the tombs are floodlit at night
      grass.color.setScalar(MathUtils.lerp(1, 0.6, night));
    },
  };
}

export default { id: 'persepolis', label: { province: 'فارس', city: 'مرودشت', place: 'تخت جمشید' }, build };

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
import { limestone, masonry, groundTex, shaftTex, processionTex, stairTex, jambTex, featherTex, rockTex, tnoise, tfbm } from './persepolis/ptex.js';
import { COL, DRUMS, columnBase, columnShaft, columnCapital, bulls, gatePier, doorway, merlon, merge, box, boxMap, place, erode, clean, cyl } from './persepolis/parts.js';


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
    vec3 lampAt(vec3 lp, vec3 P, vec3 N) {
      vec3 L = lp - P; float d2 = dot(L, L); L *= inversesqrt(d2);
      float up = 0.1 + 0.9 * smoothstep(0.0, 0.85, dot(-L, lampUp));
      return vec3(max(dot(N, L), 0.0) * up / (1.0 + d2 * 0.06 + d2 * d2 * 0.00012));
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
        decl += '\nvarying vec3 vLamp;'; body = 'acc = lampAt(vLamp, P, normal);';
      } else {
        sh.uniforms.lampPos = { value: grp.view };
        decl += `\nuniform vec3 lampPos[${grp.n}];`; body = `for (int i = 0; i < ${grp.n}; i++) acc += lampAt(lampPos[i], P, normal);`;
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
  const mas = T('mas', () => masonry(1024, 8, 5));
  const grd = T('grd', () => groundTex(1024, 11));
  const shaftT = T('shaft', () => shaftTex(DRUMS, 512, 1024, 17));

  const stoneMat = (o = {}, mode = 'A') => lit(new MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0, ...o }), mode);
  const mBase = (mode) => stoneMat({ map: rep(lime.map, 2, 1), normalMap: rep(lime.normalMap, 2, 1), roughnessMap: rep(lime.roughnessMap, 2, 1) }, mode);
  const mShaft = (mode) => { const m = stoneMat({ map: shaftT.map, roughnessMap: shaftT.roughnessMap, normalMap: rep(lime.normalMap, 3, 6) }, mode); m.normalScale.set(0.5, 0.5); return m; };
  const mCap = (mode) => stoneMat({ map: rep(lime.map, 2, 2), normalMap: rep(lime.normalMap, 2, 2), roughnessMap: rep(lime.roughnessMap, 2, 2) }, mode);
  const mBull = (mode) => { const m = stoneMat({ map: rep(lime.map, 1, 1), normalMap: rep(lime.normalMap, 1, 1), roughnessMap: rep(lime.roughnessMap, 1, 1) }, mode); m.normalScale.set(0.4, 0.4); return m; };
  const matBase = mBase('A'), matShaft = mShaft('A'), matCap = mCap('A'), matBull = mBull('A');
  const matWall = stoneMat({ map: mas.map, normalMap: mas.normalMap, roughnessMap: mas.roughnessMap });
  const matGround = stoneMat({ map: rep(grd.map, 1, 1), normalMap: rep(grd.normalMap, 1, 1), roughnessMap: rep(grd.roughnessMap, 1, 1), vertexColors: true });
  matGround.normalScale.set(1.2, 1.2);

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
  const rock = T('rock', () => rockTex(512, 71));
  const mtnMat = new MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, map: rock.map, normalMap: rock.normalMap });
  mtnMat.normalScale.set(1.0, 1.0);
  {
    const W = 2600, D = 1000, g = new PlaneGeometry(W, D, 300, 150); g.rotateX(-Math.PI / 2);
    const p = g.attributes.position, nA = tnoise(91), nB = tnoise(92), nC = tnoise(93);
    const Hs = new Float32Array(p.count);
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i) - 700; // z from -200 to -1200
      const t = MathUtils.clamp((-z - 300) / 380, 0, 1), rise = t * t * (3 - 2 * t);
      const crest = 70 + 70 * tfbm(nA, x / W + 0.5, 0.3, 6, 4) - 22 * Math.exp(-Math.pow((x - 30) / 160, 2));
      const u = x / W + 0.5, v = (z + 200) / -D;
      const gul = 1 - Math.abs(2 * tfbm(nB, u + 0.03 * tfbm(nC, u, v, 8, 3), v, 40, 4, 0.55, 6) - 1); // gullies run down the slope
      const det = tfbm(nC, u, v, 60, 4);
      let h = crest * rise + (gul - 0.6) * 42 * rise * (1 - rise * 0.35) + (det - 0.5) * 26 * rise + Math.max(0, t - 0.75) * (tfbm(nA, u, v, 9, 4) - 0.4) * 90;
      h = Math.max(h, 0) + (t > 0 ? 0 : 0);
      p.setXYZ(i, x, h, z); Hs[i] = gul;
    }
    g.computeVertexNormals();
    const nr = g.attributes.normal, colA = [];
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i), x = p.getX(i), slope = 1 - nr.getY(i);
      const dip = y + x * 0.06 + (hn(x * 0.02, p.getZ(i) * 0.02) - 0.5) * 6;
      const band = 0.5 + 0.5 * Math.sin(dip * 0.55) * Math.sin(dip * 0.13 + 1.3);
      let r = 0.5, gg = 0.46, b = 0.42;                                     // grey limestone, darker where it is bare cliff
      const crag = MathUtils.smoothstep(0.25, 0.55, slope) * (0.6 + 0.8 * (hn(x * 0.03, p.getZ(i) * 0.03) - 0.3));
      r -= crag * 0.12; gg -= crag * 0.11; b -= crag * 0.09;
      r += (band - 0.5) * 0.16; gg += (band - 0.5) * 0.15; b += (band - 0.5) * 0.13;
      const scree = MathUtils.smoothstep(0.3, 0.1, slope) * (0.7 + 0.3 * hn(x * 0.05 + 9, p.getZ(i) * 0.05));  // gentler slopes: pale scree and soil
      r = r * (1 - scree) + 0.68 * scree; gg = gg * (1 - scree) + 0.6 * scree; b = b * (1 - scree) + 0.5 * scree;
      const gully = MathUtils.smoothstep(0.7, 0.95, Hs[i]); r *= 1 - gully * 0.2; gg *= 1 - gully * 0.2; b *= 1 - gully * 0.17;
      const foot = MathUtils.smoothstep(12, 0, y); r = r * (1 - foot) + 0.72 * foot; gg = gg * (1 - foot) + 0.64 * foot; b = b * (1 - foot) + 0.5 * foot;
      colA.push(r, gg, b);
      g.attributes.uv.setXY(i, x / 110, (y + x * 0.06) / 80);
    }
    g.setAttribute('color', new Float32BufferAttribute(colA, 3));
    const m = new Mesh(g, mtnMat); m.receiveShadow = true; scene.add(m);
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
  const geoBase = columnBase(), geoShaft = columnShaft(), geoCap = columnCapital(), geoBull = bulls();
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
    const [lx, lz] = camDir(c.x, c.z, 2.2), lamp = c.standing ? [lx, c.y + 0.35, lz] : [0, -1e4, 0];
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
  {
    const ped = boxMap(merge([box(3.6, 0.9, 2.0, [0, 0.45, 0]), box(3.9, 0.2, 2.3, [0, 0.1, 0])]), 2);
    const bull = geoBullFree; bull.translate(0, 0.9, 0);
    for (const g of [ped, bull]) { g.rotateY(HR); g.translate(HX, 0, HZ); }
    scene.add(shadowy(new Mesh(ped, matCap)), shadowy(new Mesh(bull, matBull)));
  }

  // ------------------------------------------------------------------ the Gate of All Nations
  const feather = T('feather', () => featherTex(512, 512, 61));
  const matWing = stoneMat({ map: rep(lime.map, 1, 1), normalMap: feather.normalMap, roughness: 0.9 });
  matWing.normalScale.set(1.6, 1.6);
  {
    const right = gatePier(1, true), left = gatePier(2, true);
    const mirror = (g) => { g.scale(-1, 1, 1); const ix = g.index; for (let i = 0; i < ix.count; i += 3) { const a = ix.getX(i + 1); ix.setX(i + 1, ix.getX(i + 2)); ix.setX(i + 2, a); } g.computeVertexNormals(); return g; };
    // right pier: inner face toward -x at x=+2; left pier mirrored, inner face toward +x at x=-2
    for (const k of ['stone', 'body', 'wing']) { right[k].translate(2.0, 0, 0); mirror(left[k]); left[k].translate(-2.0, 0, 0); }
    const stoneG = merge([right.stone, left.stone]), bodyG = merge([right.body, left.body]), wingG = merge([right.wing, left.wing]);
    for (const g of [stoneG, bodyG, wingG]) { g.rotateY(GR); g.translate(GX, 0, GZ); }
    scene.add(shadowy(new Mesh(stoneG, matWall)), shadowy(new Mesh(bodyG, matCap)), shadowy(new Mesh(wingG, matWing)));
    // the threshold between the piers
    const th = box(4.0, 0.25, 6, [0, 0.12, 0]); th.rotateY(GR); th.translate(GX, 0, GZ); scene.add(shadowy(new Mesh(boxMap(th, 2), matBase)));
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
    const drum = clean(columnShaft(1.15));
    const drums = [], blocks = [];
    const put = (list, x, y, z, rx, ry, rz, sx, sy, sz) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.scale.set(sx, sy, sz); o.updateMatrix(); list.push(o.matrix.clone()); };
    for (let k = 0; k < 14; k++) { const x = -4 + R() * 60, z = -12 - R() * 70; put(drums, x, PY + 0.72, z, 0, R() * 6, Math.PI / 2, 0.95, 1, 0.95); }
    for (let k = 0; k < 8; k++) { const x = -30 + R() * 25, z = 6 - R() * 40; put(drums, x, 0.7, z, 0, R() * 6, Math.PI / 2, 0.9, 1, 0.9); }
    for (let k = 0; k < 60; k++) { const x = -40 + R() * 40, z = 14 - R() * 70, s = 0.5 + R() * 1.4; put(blocks, x, s * 0.35, z, (R() - 0.5) * 0.2, R() * 6, (R() - 0.5) * 0.2, s * (1 + R()), s * 0.7, s); }
    for (let k = 0; k < 26; k++) { const x = PX0 + R() * 70, z = FZ + 1.5 + R() * 4, s = 0.4 + R() * 0.8; if (x > SX0 - 1 && x < SX1 + 1) continue; put(blocks, x, s * 0.3, z, (R() - 0.5) * 0.3, R() * 6, (R() - 0.5) * 0.3, s * (1 + R()), s * 0.6, s); }
    const dm = new InstancedMesh(drum, matShaft, drums.length); drums.forEach((m, i) => dm.setMatrixAt(i, m)); scene.add(shadowy(dm));
    const bg = boxMap(erode(new BoxGeometry(1, 1, 1, 4, 4, 4), 0.06, 2.5, 5), 1.2);
    const bm = new InstancedMesh(bg, matCap, blocks.length); blocks.forEach((m, i) => bm.setMatrixAt(i, m)); scene.add(shadowy(bm));
  }

  // ------------------------------------------------------------------ dry grass, pines and cypresses
  const grassU = { time: { value: 0 } };
  const grass = (() => {
    // a tuft: nine blades fanning out from one root, each bending outward
    const N = 3800, g = new BufferGeometry(), pos = [], uv = [], idx = [], segs = 3, rb = rng(12);
    for (let k = 0; k < 13; k++) {
      const a = rb() * Math.PI * 2, lean = 0.2 + rb() * 0.6, hh = 0.35 + rb() * 0.6, w0 = 0.014 + rb() * 0.012, base = pos.length / 3;
      const ca = Math.cos(a), sa = Math.sin(a);
      for (let i = 0; i <= segs; i++) {
        const t = i / segs, w = w0 * (1 - t * 0.85), off = lean * t * t * hh, y = hh * t * (1 - 0.15 * lean * t);
        pos.push(ca * off - sa * w, y, sa * off + ca * w, ca * off + sa * w, y, sa * off - ca * w); uv.push(0, t, 1, t);
      }
      for (let i = 0; i < segs; i++) { const q = base + i * 2; idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); }
    }
    g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const m = new MeshStandardMaterial({ color: 0xc4ad80, roughness: 0.9, side: DoubleSide });
    m.onBeforeCompile = (sh) => {
      sh.uniforms.time = grassU.time;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float time;')
        .replace('#include <begin_vertex>', `#include <begin_vertex>
          vec3 ip = vec3(instanceMatrix[3][0], instanceMatrix[3][1], instanceMatrix[3][2]);
          float gust = sin(time * 0.6 + ip.x * 0.05) * 0.5 + 0.5;
          float sway = (sin(time * 1.9 + ip.x * 0.7 + ip.z * 0.4) * 0.5 + 0.3 + gust * 0.7) * 0.16;
          transformed.x += sway * uv.y * uv.y; transformed.y -= abs(sway) * 0.2 * uv.y * uv.y;`);
    };
    lit(m, 'pers-grass');
    const mesh = new InstancedMesh(g, m, N), c = new Color(); let n = 0;
    const clumpN = tnoise(5);
    while (n < N) {
      // clumps: along the foot of the platform, around the gate, and in patches on the terrace near us
      const q = R(); let x, z, y = 0;
      if (q < 0.3) { x = PX0 + R() * 60; z = FZ + 0.3 + Math.pow(R(), 2) * 3; }
      else if (q < 0.45) { x = GX - 9 + R() * 18; z = GZ - 8 + R() * 16; }
      else { x = -40 + R() * 72; z = 50 - Math.pow(R(), 0.6) * 62; }
      if (clumpN(x * 0.35, z * 0.35) < 0.5 && q >= 0.3) continue;
      if (x > SX0 - 0.5 && x < SX1 + 0.5 && z > FZ && z < FZ + 4.2) continue;
      o.position.set(x, y, z); o.rotation.set((R() - 0.5) * 0.6, R() * Math.PI, (R() - 0.5) * 0.6);
      const s = 0.35 + R() * 0.6; o.scale.set(s * (0.8 + R() * 0.5), s, s * (0.8 + R() * 0.5)); o.updateMatrix();
      mesh.setMatrixAt(n, o.matrix); const tn = 0.7 + R() * 0.35, gr = R() < 0.25 ? 0.08 : 0; mesh.setColorAt(n, c.setRGB(tn * (1 - gr * 1.5), tn * (0.96 + gr), tn * (0.82 + gr * 0.5))); n++;
    }
    mesh.instanceMatrix.needsUpdate = true; mesh.receiveShadow = true; scene.add(mesh);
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
  const sunDay = new Vector3(-120, 58, -8), sunNight = new Vector3(-70, 120, -40), sunNow = new Vector3(), sunLast = new Vector3();

  // lamps: one in front of each standing column, two at each gate pier, at the stair and the doorways
  for (const [lx, lz] of [[-3.2, 6], [3.2, 6], [-1, 9]]) { const [x, z] = gateLocal(lx, lz); lampsA.world.push(new Vector3(x, 0.4, z)); }
  lampsA.world.push(new Vector3(HX - 1.2, 0.3, HZ + 2.8), new Vector3(SC0 - 2, 0.4, FZ + 6.5), new Vector3(SC1 + 2, 0.4, FZ + 6.5));
  lampsB.world.push(new Vector3(-24, PY + 2.6, -133), new Vector3(-6, PY + 2.6, -133));

  if (/[?&]debug=1/.test(location.search)) window.__persepolis = { scene, sun, lampU, lampsA, lampsB, times: { ...times, total: Math.round(performance.now() - t0) } };
  const camPos = camP.clone(), camLook = camL.clone();
  let shadowFrames = 8; // the first frames always redraw the shadow map
  return {
    camera: { pos: camPos, look: camLook, fov: 42 },
    flock: { yMin: 24, yMax: 40, zMin: -95, zMax: -45 },
    update(t, dt, camera) {
      grassU.time.value = t;
      // narrow screens: step back so the columns on both sides still frame the middle
      const a = camera.aspect, back = a < 1 ? MathUtils.clamp((1 - a) * 48, 0, 26) : 0;
      camPos.set(camP.x + 2 * (back / 26), camP.y + back * 0.03, camP.z + back); camLook.set(camL.x + 2 * (back / 26), camL.y + back * 0.42, camL.z);
      camera.updateMatrixWorld();
      const vm = camera.matrixWorldInverse;
      for (const G of [lampsA, lampsB]) G.world.forEach((p, i) => G.view[i].copy(p).applyMatrix4(vm));
      lampU.lampUp.value.set(0, 1, 0).transformDirection(vm);
    },
    applyColors(col, night) {
      // sky fill and bounce from the warm ground; the main key light is replaced by our shadow-casting sun
      lights.hemi.color.copy(col.sky1).lerp(new Color(0xffffff), 0.35);
      lights.hemi.groundColor.set(night > 0.5 ? 0x1a1814 : 0xb89c78).lerp(col.hill2, 0.15);
      lights.hemi.intensity = MathUtils.lerp(0.5, 0.5, night);
      lights.back.intensity = MathUtils.lerp(0.35, 0.25, night);
      lights.key.intensity = 0;
      sunNow.lerpVectors(sunDay, sunNight, night);
      sun.position.copy(sun.target.position).add(sunNow);
      sun.color.set(0xffe2b8).lerp(new Color(0x9fb6ff).lerp(col.moon, 0.25), night);
      sun.intensity = MathUtils.lerp(5.6, 0.55, night);
      if (sunLast.distanceToSquared(sunNow) > 1e-4 || shadowFrames > 0) { sunLast.copy(sunNow); renderer.shadowMap.needsUpdate = true; shadowFrames--; }
      lampU.lampK.value = night * night * 3.2;
      scene.fog.density = MathUtils.lerp(0.0011, 0.0015, night);
      mtnMat.color.set(0xffffff).lerp(col.sky3, 0.08);
      haze.color.copy(col.sky3); haze.opacity = MathUtils.lerp(0.4, 0.25, night);
      treeMat.color.set(night > 0.5 ? 0x1d2418 : 0x3a4428);
      grass.color.set(0xc4ad80).multiplyScalar(MathUtils.lerp(1, 0.6, night));
    },
  };
}

export default { id: 'persepolis', label: { province: 'فارس', city: 'مرودشت', place: 'تخت جمشید' }, build };

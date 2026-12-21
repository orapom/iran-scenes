// The park below the lookout: the memorial of the unknown martyrs on its knoll (an octagonal kiosk of eight
// ogee arches between grey stone piers, white shells rising to a short drum and a gilded onion dome with its spike,
// on an oval paved terrace with a railing and a clipped hedge, ringed by rubble-stone retaining walls), the low
// octagonal pavilion beside it, the asphalt roads with their tall lamps, the stepped water stair, the planted Eldar
// pines and Arizona cypresses, and the slope's rocks and grey-green shrubs. Plan in site.js; sizes in NOTES.md.
import {
  Group, Mesh, MeshStandardMaterial, BufferGeometry, Float32BufferAttribute, LatheGeometry, CylinderGeometry, BoxGeometry,
  Shape, Path, ExtrudeGeometry, Vector2, Vector3, InstancedMesh, Object3D, Color, DodecahedronGeometry, CircleGeometry,
  PlaneGeometry, DoubleSide, Points, ShaderMaterial, AdditiveBlending,
} from 'three';
import { groundY, TERRACE_Y, ovalR, inPoly, CASC, cascadeLocal } from './land.js';
import { curve } from './grid.js';
import { MEMORIAL, ROADS, ROUNDABOUT, PLANTING, CASCADE, LAMP_SPACING } from './site.js';
import { rng, noise2 } from '../../tex.js';

const gy = (x, z) => groundY(x, z) - curve(x, z);

// ------------------------------------------------------------------ the kiosk
function kiosk(M) {
  const g = new Group(), R = 3.7, N = 8, side = 2 * R * Math.sin(Math.PI / N), Hp = 5.0;
  // eight piers
  const pier = new BoxGeometry(0.62, Hp, 0.62); pier.translate(0, Hp / 2, 0);
  for (let k = 0; k < N; k++) { const a = (k + 0.5) / N * Math.PI * 2, m = new Mesh(pier, M.pier); m.position.set(Math.cos(a) * R, 0, Math.sin(a) * R); m.rotation.y = -a; m.castShadow = true; g.add(m); }
  // eight arch panels: a white frame with an ogee opening, and a pointed crest above
  const w = side - 0.5, s = new Shape();
  s.moveTo(-w / 2, 0.0); s.lineTo(w / 2, 0.0); s.lineTo(w / 2, Hp + 0.3); s.lineTo(0.18, Hp + 1.15); s.lineTo(0, Hp + 1.35); s.lineTo(-0.18, Hp + 1.15); s.lineTo(-w / 2, Hp + 0.3); s.lineTo(-w / 2, 0);
  const o = 0.92 * w / 2, h0 = 3.05, hole = new Path();
  hole.moveTo(-o, 0.0); hole.lineTo(-o, h0);
  hole.bezierCurveTo(-o, h0 + 0.9, -0.12, h0 + 1.05, 0, h0 + 1.75); hole.bezierCurveTo(0.12, h0 + 1.05, o, h0 + 0.9, o, h0); hole.lineTo(o, 0.0); hole.lineTo(-o, 0.0);
  s.holes.push(hole);
  const pg = new ExtrudeGeometry(s, { depth: 0.32, bevelEnabled: false, curveSegments: 10 }); pg.translate(0, 0, -0.16);
  const rApo = R * Math.cos(Math.PI / N);
  for (let k = 0; k < N; k++) {
    const a = k / N * Math.PI * 2, m = new Mesh(pg, M.white); m.position.set(Math.cos(a) * rApo, 0, Math.sin(a) * rApo); m.rotation.y = Math.PI / 2 - a; m.castShadow = true; g.add(m);
    // the dark grey line that frames each opening
    const fr = new Mesh(new ExtrudeGeometry((() => { const t = new Shape(); t.moveTo(-o - 0.12, 0); t.lineTo(-o - 0.12, h0); t.bezierCurveTo(-o - 0.12, h0 + 1.0, -0.14, h0 + 1.15, 0, h0 + 1.92); t.bezierCurveTo(0.14, h0 + 1.15, o + 0.12, h0 + 1.0, o + 0.12, h0); t.lineTo(o + 0.12, 0); t.lineTo(o, 0); t.lineTo(o, h0); t.bezierCurveTo(o, h0 + 0.9, 0.12, h0 + 1.05, 0, h0 + 1.75); t.bezierCurveTo(-0.12, h0 + 1.05, -o, h0 + 0.9, -o, h0); t.lineTo(-o, 0); return t; })(), { depth: 0.36, bevelEnabled: false, curveSegments: 10 }), M.pier);
    fr.geometry.translate(0, 0, -0.18); fr.position.copy(m.position); fr.rotation.copy(m.rotation); g.add(fr);
  }
  // the white shells: an octagonal lathe curving in from the crests to the drum, with grey seams on the ribs
  const prof = [[rApo + 0.2, Hp + 0.2], [rApo + 0.32, Hp + 0.75], [rApo + 0.05, Hp + 1.35], [rApo - 0.6, Hp + 1.85], [2.35, Hp + 2.15], [2.15, Hp + 2.3]].map(([a, b]) => new Vector2(a, b));
  const shell = new Mesh(new LatheGeometry(prof, 8, Math.PI / 8 + Math.PI / 2), M.white); shell.castShadow = true; g.add(shell);
  const ribs = new Mesh(new LatheGeometry(prof.map((p) => new Vector2(p.x + 0.03, p.y)), 8, Math.PI / 8 + Math.PI / 2), M.seam); g.add(ribs);
  // drum and gilded dome (an onion, slightly pointed), with the spike
  const drum = new Mesh(new CylinderGeometry(2.15, 2.2, 0.6, 32), M.white); drum.position.y = Hp + 2.55; g.add(drum);
  const dp = []; const Dr = 2.3, Dh = 3.4;
  for (let i = 0; i <= 24; i++) { const t = i / 24, r = Dr * (t < 0.35 ? 0.92 + 0.08 * Math.sin(t / 0.35 * Math.PI / 2) : Math.pow(Math.cos((t - 0.35) / 0.65 * Math.PI / 2), 1.25) * (1 - 0.12 * (t - 0.35))); dp.push(new Vector2(Math.max(0.02, r), t * Dh)); }
  const dome = new Mesh(new LatheGeometry(dp, 48), M.gold); dome.position.y = Hp + 2.85; dome.castShadow = true; g.add(dome);
  const spike = new Mesh(new CylinderGeometry(0.03, 0.07, 1.6, 6), M.gold); spike.position.y = Hp + 2.85 + Dh + 0.7; g.add(spike);
  // inside: the floor, the tomb and the boards of photographs
  const tomb = new Mesh(new BoxGeometry(2.0, 0.5, 0.9), M.pier); tomb.position.y = 0.25; g.add(tomb);
  const ceil = new Mesh(new CircleGeometry(rApo, 8), M.shadow); ceil.rotation.x = Math.PI / 2; ceil.position.y = Hp + 0.25; g.add(ceil);
  return g;
}

// ------------------------------------------------------------------ helpers
// a ribbon along a polyline, draped on the ground (width w, raised dy), uv u along / v across
function ribbon(pts, w, dy, step = 2.5) {
  const P = []; for (let i = 0; i < pts.length - 1; i++) { const [a, b] = [pts[i], pts[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L / step)); for (let k = 0; k < n; k++) P.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); }
  P.push(pts[pts.length - 1]);
  const pos = [], uv = [], idx = []; let u = 0;
  for (let i = 0; i < P.length; i++) {
    const p = P[i], q = P[Math.min(P.length - 1, i + 1)], o = P[Math.max(0, i - 1)], tx = q[0] - o[0], tz = q[1] - o[1], l = Math.hypot(tx, tz) || 1, nx = -tz / l, nz = tx / l;
    if (i) u += Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]);
    for (const s of [-1, 1]) { const x = p[0] + nx * w / 2 * s, z = p[1] + nz * w / 2 * s; pos.push(x, Math.max(gy(x, z), gy(p[0], p[1]) - 0.4) + dy + 0.15, z); uv.push(u, (s + 1) / 2 * w); }
    if (i) { const a = (i - 1) * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
// a vertical band round the oval at scale k (top/bottom heights from functions of x, z)
function ovalWall(k, top, bot, n = 160) {
  const O = MEMORIAL.oval, cr = Math.cos(O.rot), sr = Math.sin(O.rot), pos = [], uv = [], idx = []; let u = 0, px = 0, pz = 0;
  for (let i = 0; i <= n; i++) {
    const t = i / n * Math.PI * 2, a = Math.cos(t) * O.a * k, b = Math.sin(t) * O.b * k, x = O.c[0] + a * cr - b * sr, z = O.c[1] + a * sr + b * cr;
    if (i) u += Math.hypot(x - px, z - pz); px = x; pz = z;
    const c = curve(x, z); pos.push(x, top(x, z) - c, z, x, bot(x, z) - c, z); uv.push(u / 2, (top(x, z) - bot(x, z)) / 2, u / 2, 0);
    if (i) { const j = (i - 1) * 2; idx.push(j, j + 1, j + 2, j + 2, j + 1, j + 3); }
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const ovalPt = (k, t) => { const O = MEMORIAL.oval, cr = Math.cos(O.rot), sr = Math.sin(O.rot), a = Math.cos(t) * O.a * k, b = Math.sin(t) * O.b * k; return [O.c[0] + a * cr - b * sr, O.c[1] + a * sr + b * cr]; };

export function park(M, U, patch) {
  const group = new Group(), r = rng(303), R = (a, b) => a + r() * (b - a), o = new Object3D(), col = new Color();
  // the memorial
  const [kx, kz] = MEMORIAL.kiosk, ky = TERRACE_Y - curve(kx, kz);
  const K = kiosk(M); K.position.set(kx, ky, kz); K.rotation.y = 0.12; group.add(K);
  // the terrace: pale paving, an oval
  { const g = new CircleGeometry(1, 96); g.rotateX(-Math.PI / 2); const O = MEMORIAL.oval; const m = new Mesh(g, M.paving); m.scale.set(O.a, 1, O.b); m.rotation.y = -O.rot; m.position.set(O.c[0], TERRACE_Y + 0.08 - curve(...O.c), O.c[1]); m.receiveShadow = true; group.add(m); }
  // the retaining walls: the terrace's edge and a lower ring, rubble stone
  group.add(new Mesh(ovalWall(1.025, () => TERRACE_Y + 0.35, () => TERRACE_Y - 2.6), M.wall));
  group.add(new Mesh(ovalWall(1.405, (x, z) => groundY(x, z) + 0.2, (x, z) => groundY(x, z) - 1.6), M.wall));
  // the hedge (clipped, dark) just inside the edge and the railing: posts and two rails
  { const n = 160, hg = new BoxGeometry(1, 1, 1), hm = new InstancedMesh(hg, M.hedge, n * 3); let hk = 0;
    for (let i = 0; i < n; i++) for (const [k, hh] of [[0.975, 0.9], [1.37, 0.8], [1.1, 0.8]]) {
      const t = i / n * Math.PI * 2, [x, z] = ovalPt(k, t), [x2, z2] = ovalPt(k, t + 0.03), y = k < 1 ? TERRACE_Y : groundY(x, z) - 0.1;
      o.position.set(x, y - curve(x, z) + hh / 2, z); o.rotation.set(0, -Math.atan2(z2 - z, x2 - x), 0); o.scale.set(1.3, hh * R(0.9, 1.1), 0.9); o.updateMatrix(); hm.setMatrixAt(hk, o.matrix);
      hm.setColorAt(hk++, col.setRGB(R(0.85, 1.1), R(0.9, 1.1), R(0.85, 1.05)));
    }
    hm.castShadow = true; group.add(hm);
    const pn = 140, pm = new InstancedMesh(new BoxGeometry(0.05, 0.9, 0.05), M.metal, pn);
    for (let i = 0; i < pn; i++) { const [x, z] = ovalPt(1.0, i / pn * Math.PI * 2); o.position.set(x, TERRACE_Y + 0.45 - curve(x, z), z); o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1); o.updateMatrix(); pm.setMatrixAt(i, o.matrix); }
    group.add(pm);
  }
  // the pavilion: an octagon of stone with a low white roof and a little lantern
  { const [px, pz] = MEMORIAL.pavilion, py = gy(px, pz), p = new Group();
    const wall = new Mesh(new CylinderGeometry(6.2, 6.2, 2.6, 8), M.stone); wall.position.y = 1.3; p.add(wall);
    const roof = new Mesh(new CylinderGeometry(1.6, 7.4, 1.6, 8), M.roofWhite); roof.position.y = 3.4; p.add(roof);
    const lan = new Mesh(new CylinderGeometry(1.1, 1.2, 0.8, 8), M.roofWhite); lan.position.y = 4.6; p.add(lan);
    const cap = new Mesh(new CylinderGeometry(0.2, 1.5, 0.6, 8), M.roofWhite); cap.position.y = 5.3; p.add(cap);
    p.position.set(px, py, pz); p.traverse((m) => { m.castShadow = true; }); group.add(p); }

  // roads, the roundabout, kerbs
  for (const rd of ROADS) { const m = new Mesh(ribbon(rd.pts, rd.w, 0.14), M.asphalt); m.receiveShadow = true; group.add(m);
    for (const s of [-1, 1]) { const off = rd.pts.map((p, i, a) => { const q = a[Math.min(a.length - 1, i + 1)], b = a[Math.max(0, i - 1)], tx = q[0] - b[0], tz = q[1] - b[1], l = Math.hypot(tx, tz) || 1; return [p[0] - tz / l * (rd.w / 2 + 0.15) * s, p[1] + tx / l * (rd.w / 2 + 0.15) * s]; }); group.add(new Mesh(ribbon(off, 0.3, 0.22), M.kerb)); } }
  { const [cx, cz] = ROUNDABOUT.c, m = new Mesh(new CylinderGeometry(ROUNDABOUT.r, ROUNDABOUT.r, 0.4, 32), M.kerb); m.position.set(cx, gy(cx, cz) + 0.2, cz); group.add(m);
    const lw = new Mesh(new CylinderGeometry(ROUNDABOUT.r - 0.3, ROUNDABOUT.r - 0.3, 0.45, 32), M.lawn); lw.position.copy(m.position); group.add(lw); }

  // lamps: tall grey poles with a curved arm and a flat head, along the roads, on the terrace two short ones
  const lamps = [];
  for (const rd of ROADS.slice(0, 3)) { let acc = R(0, LAMP_SPACING); for (let i = 0; i < rd.pts.length - 1; i++) { const a = rd.pts[i], b = rd.pts[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]); while (acc < L) { const t = acc / L, tx = (b[0] - a[0]) / L, tz = (b[1] - a[1]) / L, x = a[0] + (b[0] - a[0]) * t - tz * (rd.w / 2 + 0.8), z = a[1] + (b[1] - a[1]) * t + tx * (rd.w / 2 + 0.8); lamps.push({ x, z, h: 9, ax: tz, az: -tx }); acc += LAMP_SPACING; } acc -= L; } }
  for (const t of [0.6, 2.2, 3.7, 5.2]) { const [x, z] = ovalPt(0.88, t); lamps.push({ x, z, h: 7.5, ax: 0, az: 0, on: TERRACE_Y }); }
  const poleG = new CylinderGeometry(0.07, 0.12, 1, 6); poleG.translate(0, 0.5, 0);
  const poles = new InstancedMesh(poleG, M.metal, lamps.length), heads = new InstancedMesh(new BoxGeometry(0.9, 0.16, 0.35), M.lampHead, lamps.length * 2);
  const glowP = [];
  lamps.forEach((l, i) => {
    const y = (l.on ?? groundY(l.x, l.z)) - curve(l.x, l.z);
    o.position.set(l.x, y, l.z); o.rotation.set(0, 0, 0); o.scale.set(1, l.h, 1); o.updateMatrix(); poles.setMatrixAt(i, o.matrix);
    const hx = l.x + l.ax * 1.2, hz = l.z + l.az * 1.2;
    o.position.set(hx, y + l.h - 0.1, hz); o.rotation.set(0, Math.atan2(-l.az, l.ax), 0); o.scale.set(1.4, 1, 1); o.updateMatrix(); heads.setMatrixAt(i * 2, o.matrix);
    o.position.set(l.x + l.ax * 0.5, y + l.h + 0.05, l.z + l.az * 0.5); o.scale.set(1.3, 0.6, 0.25); o.updateMatrix(); heads.setMatrixAt(i * 2 + 1, o.matrix);
    glowP.push(hx, y + l.h - 0.3, hz);
  });
  poles.castShadow = true; group.add(poles, heads);
  // their light at night: a glow at each head and a warm pool on the ground below
  const pg = new BufferGeometry(); pg.setAttribute('position', new Float32BufferAttribute(glowP, 3));
  const glowM = new ShaderMaterial({ uniforms: { uOn: U.uLamps, uPx: U.uPx },
    vertexShader: 'uniform float uPx; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); gl_Position = projectionMatrix * mv; gl_PointSize = uPx * clamp(900.0 / -mv.z, 3.0, 40.0); }',
    fragmentShader: 'uniform float uOn; void main(){ vec2 p = gl_PointCoord*2.0-1.0; float r = dot(p,p); if (r>1.0) discard; gl_FragColor = vec4(vec3(1.0,0.82,0.55) * (exp(-r*6.0)*1.6 + exp(-r*1.5)*0.25) * uOn, 1.0); }',
    transparent: true, depthWrite: false, blending: AdditiveBlending });
  const glow = new Points(pg, glowM); glow.frustumCulled = false; group.add(glow);
  const poolG = new PlaneGeometry(1, 1); poolG.rotateX(-Math.PI / 2);
  const poolM = new ShaderMaterial({ uniforms: { uOn: U.uLamps }, vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position,1.0); }',
    fragmentShader: 'uniform float uOn; varying vec2 vU; void main(){ float r = length(vU*2.0-1.0); gl_FragColor = vec4(vec3(1.0,0.7,0.38) * pow(max(0.0,1.0-r),2.2) * 0.55 * uOn, 1.0); }',
    transparent: true, depthWrite: false, blending: AdditiveBlending });
  const pools = new InstancedMesh(poolG, poolM, lamps.length);
  lamps.forEach((l, i) => { const x = l.x + l.ax * 2, z = l.z + l.az * 2; o.position.set(x, (l.on ?? groundY(x, z)) - curve(x, z) + 0.3, z); o.rotation.set(0, 0, 0); o.scale.set(22, 1, 22); o.updateMatrix(); pools.setMatrixAt(i, o.matrix); });
  pools.renderOrder = 4; group.add(pools);

  // the water stair: stepped basins with stone kerbs, water, white falls between
  { const n = CASCADE.steps, [ax, az] = CASCADE.top, dir = CASC.dir, ang = Math.atan2(dir[0], dir[1]);
    for (let k = 0; k < n; k++) {
      const t = (k + 0.5) / n, x = ax + dir[0] * CASC.len * t, z = az + dir[1] * CASC.len * t, y = CASC.yTop + (CASC.yFoot - CASC.yTop) * (k / n) - curve(x, z);
      const kerb = new Mesh(new BoxGeometry(CASCADE.w + 1, 0.7, CASC.len / n), M.stone); kerb.position.set(x, y + 0.05, z); kerb.rotation.y = ang; group.add(kerb);
      const water = new Mesh(new PlaneGeometry(CASCADE.w - 0.6, CASC.len / n - 0.8), M.water); water.rotation.set(-Math.PI / 2, 0, ang); water.position.set(x, y + 0.42, z); group.add(water);
      if (k < n - 1) { const fx = x + dir[0] * CASC.len / n * 0.5, fz = z + dir[1] * CASC.len / n * 0.5, drop = (CASC.yTop - CASC.yFoot) / n;
        const fall = new Mesh(new PlaneGeometry(CASCADE.w - 1.4, Math.max(0.3, drop)), M.foam); fall.position.set(fx, y + 0.42 - drop / 2, fz); fall.rotation.set(0, ang, 0); group.add(fall); }
    }
  }

  // rocks on the slope near the eye: angular grey-green blocks half buried, more where it is steep
  { const rg = new DodecahedronGeometry(1, 0), n0 = noise2(71, 64); const pa = rg.attributes.position; for (let i = 0; i < pa.count; i++) pa.setXYZ(i, pa.getX(i) * R(0.8, 1.25), pa.getY(i) * R(0.55, 0.9), pa.getZ(i) * R(0.8, 1.2)); rg.computeVertexNormals();
    const list = [];
    for (let k = 0; k < 2600 && list.length < 900; k++) {
      const d = 3 + Math.pow(r(), 1.6) * 260, b = (R(15, 120)) * Math.PI / 180, x = Math.sin(b) * d, z = -Math.cos(b) * d;
      const s = groundY(x + 1, z) - groundY(x - 1, z), s2 = groundY(x, z + 1) - groundY(x, z - 1), sl = Math.hypot(s, s2) / 2;
      if (r() > 0.25 + sl * 1.2 || ovalR(x, z) < 2.0) continue;
      let onRoad = false; for (const rd of ROADS) for (let i = 0; i < rd.pts.length - 1 && !onRoad; i++) { const a = rd.pts[i], bb = rd.pts[i + 1], vx = bb[0] - a[0], vz = bb[1] - a[1], L2 = vx * vx + vz * vz, t = Math.max(0, Math.min(1, ((x - a[0]) * vx + (z - a[1]) * vz) / L2)); if (Math.hypot(x - a[0] - vx * t, z - a[1] - vz * t) < rd.w / 2 + 2) onRoad = true; }
      if (onRoad) continue;
      list.push([x, z, (0.25 + Math.pow(r(), 3) * 1.6) * (0.6 + n0(x * 0.05, z * 0.05))]);
    }
    const rm = new InstancedMesh(rg, M.rock, list.length);
    list.forEach(([x, z, s], i) => { o.position.set(x, gy(x, z) - s * 0.35, z); o.rotation.set(R(-0.4, 0.4), R(0, 6.3), R(-0.4, 0.4)); o.scale.set(s, s, s); o.updateMatrix(); rm.setMatrixAt(i, o.matrix); rm.setColorAt(i, col.setRGB(R(0.8, 1.1), R(0.82, 1.1), R(0.78, 1.0))); });
    rm.castShadow = rm.receiveShadow = true; group.add(rm);
  }

  // the planted trees (3D, near) and shrubs on the slope
  const trees = [], shrubs = [];
  const pineT = [0.075, 0.1, 0.055], cypT = [0.07, 0.1, 0.07], ashT = [0.12, 0.16, 0.06], youngT = [0.09, 0.12, 0.05];
  for (const p of PLANTING) {
    let minx = 1e9, maxx = -1e9, minz = 1e9, maxz = -1e9; for (const [x, z] of p.poly) { minx = Math.min(minx, x); maxx = Math.max(maxx, x); minz = Math.min(minz, z); maxz = Math.max(maxz, z); }
    for (let z = minz; z < maxz; z += p.spacing) for (let x = minx + ((z / p.spacing) % 2) * p.spacing / 2; x < maxx; x += p.spacing) {
      const tx = x + R(-1.5, 1.5), tz = z + R(-1.5, 1.5); if (!inPoly(tx, tz, p.poly) || r() < 0.12 || ovalR(tx, tz) < 1.05) continue;
      let onRoad = false; for (const rd of ROADS) for (let i = 0; i < rd.pts.length - 1 && !onRoad; i++) { const a = rd.pts[i], bb = rd.pts[i + 1], vx = bb[0] - a[0], vz = bb[1] - a[1], L2 = vx * vx + vz * vz, t = Math.max(0, Math.min(1, ((tx - a[0]) * vx + (tz - a[1]) * vz) / L2)); if (Math.hypot(tx - a[0] - vx * t, tz - a[1] - vz * t) < rd.w / 2 + 1.5) onRoad = true; }
      if (onRoad) continue;
      const d = Math.hypot(tx, tz), nk = d > 300 ? 0.26 : d > 150 ? 0.45 : 0.8;
      let kind, h, tint;
      if (p.kind === 'pines') { const c = r() < 0.3; kind = c ? 'cypress' : 'pine'; h = c ? R(6, 10) : R(7, 12); tint = c ? cypT : pineT; }
      else if (p.kind === 'orchard') { kind = r() < 0.6 ? 'ash' : 'pine'; h = kind === 'ash' ? R(3.5, 6) : R(3, 5); tint = kind === 'ash' ? ashT : pineT; }
      else { const q = r(); kind = q < 0.2 ? 'cypress' : q < 0.35 ? 'pine' : q < 0.5 ? 'juniper' : q < 0.8 ? 'ash' : 'bush'; h = kind === 'juniper' ? R(1.2, 2.5) : kind === 'bush' ? R(1.2, 2.4) : kind === 'ash' ? R(3, 6) : R(2.5, 5.5); tint = kind === 'cypress' ? cypT : kind === 'ash' || kind === 'bush' ? ashT.map((v, i) => v * [1.0, 1.05, 0.9][i]) : youngT; }
      trees.push({ kind, x: tx, y: gy(tx, tz), z: tz, h, tint: tint.map((v) => v * R(0.88, 1.12)), nk });
    }
  }
  // the terrace's planting behind the hedge: a few pines and the trees left of the kiosk
  for (let k = 0; k < 26; k++) { const [x, z] = ovalPt(R(1.12, 1.35), R(0, 6.28)); const q = r(); trees.push({ kind: q < 0.3 ? 'pine' : q < 0.55 ? 'juniper' : q < 0.8 ? 'cypress' : 'ash', x, y: gy(x, z), z, h: q < 0.3 ? R(5, 8) : q < 0.55 ? R(1.2, 2) : q < 0.8 ? R(2.5, 4) : R(4, 7), tint: q < 0.3 ? pineT : q < 0.8 ? cypT : ashT, nk: 0.7 }); }
  // the park's planted slopes between the stands: young pines, cypresses, junipers and broadleaves scattered thick
  // over the whole hillside (the photos show the slope green all the way down to the city's edge)
  const nearRoad = (tx, tz, m) => { for (const rd of ROADS) for (let i = 0; i < rd.pts.length - 1; i++) { const a = rd.pts[i], bb = rd.pts[i + 1], vx = bb[0] - a[0], vz = bb[1] - a[1], L2 = vx * vx + vz * vz, t = Math.max(0, Math.min(1, ((tx - a[0]) * vx + (tz - a[1]) * vz) / L2)); if (Math.hypot(tx - a[0] - vx * t, tz - a[1] - vz * t) < rd.w / 2 + m) return true; } return false; };
  for (let k = 0; k < 520; k++) {
    const d = 30 + Math.pow(r(), 0.8) * 420, b = R(15, 125) * Math.PI / 180, x = Math.sin(b) * d, z = -Math.cos(b) * d;
    if (ovalR(x, z) < 1.8 || nearRoad(x, z, 2)) continue;
    const q = r(), kind = q < 0.3 ? 'pine' : q < 0.5 ? 'cypress' : q < 0.62 ? 'juniper' : q < 0.88 ? 'ash' : 'bush';
    const h = kind === 'pine' ? R(4, 9) : kind === 'cypress' ? R(3, 7) : kind === 'juniper' ? R(1.2, 2.6) : kind === 'ash' ? R(3.5, 7) : R(1.5, 2.8);
    const tint = kind === 'pine' ? pineT : kind === 'cypress' ? cypT : kind === 'juniper' ? youngT : ashT;
    trees.push({ kind, x, y: gy(x, z), z, h, tint: tint.map((v) => v * R(0.85, 1.12)), nk: d > 250 ? 0.22 : d > 120 ? 0.35 : 0.6 });
  }
  // grey-green shrubs on the slope near the eye (wormwood, young junipers)
  for (let k = 0; k < 650; k++) {
    const d = 4 + Math.pow(r(), 1.3) * 320, b = R(10, 125) * Math.PI / 180, x = Math.sin(b) * d, z = -Math.cos(b) * d;
    if (ovalR(x, z) < 2) continue;
    shrubs.push({ kind: r() < 0.25 ? 'juniper' : 'bush', x, y: gy(x, z), z, h: r() < 0.25 ? R(0.8, 1.8) : R(0.35, 0.8), tint: r() < 0.5 ? [0.2, 0.21, 0.14] : [0.26, 0.24, 0.16], nk: d > 150 ? 0.3 : d > 80 ? 0.5 : 1 });
  }
  return { group, trees, shrubs, lamps: lamps.length };
}

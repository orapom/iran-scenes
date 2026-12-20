// The lily pond of the statue (r050, r082, r092, r079, r153, c1, c2, c6; aerial r149): a square basin right of the long
// pool (right when facing the tomb), beyond its beds and outer walk, about level with the pool's middle, set in broad
// paving that runs on toward the terrace. A low pale coping, the water high in it, dark olive over a dark floor with
// clusters of water-lily leaves and a few white and pink flowers; one small jet on a bud-shaped nozzle in front of the
// statue; the statue on its granite plinth in the water at the outer edge, the coping right behind it; then a tall
// clipped hedge, a stone bench, and a row of ash and elm whose crowns close over it. Two dark lamp standards with
// tapered lanterns stand on the walk at the pond's side.
import {
  BoxGeometry, PlaneGeometry, CylinderGeometry, CircleGeometry, SphereGeometry, LatheGeometry, Mesh, InstancedMesh, MeshStandardMaterial,
  MeshBasicMaterial, Object3D, Color, Vector2, Float32BufferAttribute, BufferGeometry, Points, PointsMaterial, CanvasTexture, SRGBColorSpace, AdditiveBlending, DoubleSide,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng } from '../../tex.js';
import { pavingTexture, PAVE_M } from './tex.js';

// the basin (inner edges), its water level and coping; the paved area round it; the hedge line behind it
// The parts are laid out in a local frame (P0) and moved as one by (OX, OZ) to where the aerial (r149) puts the pond:
// right of the long pool and level with its tomb end, its centre ~42 m off the axis at z ~30.
const OX = -3, OZ = -35;
const P0 = { x0: 39, x1: 51, z0: 57, z1: 73, water: 0.13, cope: 0.32, top: 0.2, pave: [30.5, 56, 17, 88], hedge: 54.6 };
export const PD = { ...P0, x0: P0.x0 + OX, x1: P0.x1 + OX, z0: P0.z0 + OZ, z1: P0.z1 + OZ, hedge: P0.hedge + OX, pave: [P0.pave[0] + OX, P0.pave[1] + OX, P0.pave[2] + OZ, P0.pave[3] + OZ] };

const box = (xa, xb, ya, yb, za, zb) => { const g = new BoxGeometry(xb - xa, yb - ya, zb - za); g.translate((xa + xb) / 2, (ya + yb) / 2, (za + zb) / 2); return g.toNonIndexed(); };
const flat = (xa, xb, za, zb, y = 0) => { const g = new PlaneGeometry(xb - xa, zb - za); g.rotateX(-Math.PI / 2); g.translate((xa + xb) / 2, y, (za + zb) / 2); return g.toNonIndexed(); };
const planar = (g, s = 1) => { const p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { const side = Math.abs(n.getY(i)) < 0.5; uv[i * 2] = (side ? p.getX(i) + p.getZ(i) : p.getX(i)) * s; uv[i * 2 + 1] = (side ? p.getY(i) : p.getZ(i)) * s; } g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); return g; };

export function pond(U, marble) {
  const parts = {}, po = new Object3D(), r = rng(2024), R = (a, b) => a + r() * (b - a);
  // ------------------------------------------------------------------ paving round the basin
  const pv = pavingTexture(91);
  const paveMat = new MeshStandardMaterial({ map: pv.map, roughnessMap: pv.roughnessMap, normalMap: pv.normalMap, roughness: 1, metalness: 0, normalScale: new Vector2(0.5, 0.5) });
  // by night the two lanterns throw pools of warm light on the paving, and the statue's floodlight a little round the pond
  paveMat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uLamp: U.uLamp, uLampCol: U.uLampCol });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWq;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWq = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uLamp; uniform vec3 uLampCol; varying vec3 vWq;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        {
          vec2 q = vWq.xz - vec2(-3.0, -35.0);
          vec2 a = q - vec2(37.7, 59.5), b = q - vec2(37.7, 74.8), c = q - vec2(46.0, 66.0);
          float l = exp(-dot(a, a) / 16.0) + exp(-dot(b, b) / 16.0) + 0.25 * exp(-dot(c, c) / 40.0);
          totalEmissiveRadiance += diffuseColor.rgb * uLampCol * uLamp * (0.75 * l + 0.03);
        }`);
  };
  paveMat.customProgramCacheKey = () => 'tf-pond-pave';
  const [px0, px1, pz0, pz1] = P0.pave, c = P0.cope;
  const pave = [flat(px0, px1, pz0, P0.z0 - c), flat(px0, px1, P0.z1 + c, pz1), flat(px0, P0.x0 - c, P0.z0 - c, P0.z1 + c), flat(P0.x1 + c, px1, P0.z0 - c, P0.z1 + c)].map((g) => planar(g, 1));
  parts.pave = new Mesh(mergeGeometries(pave), paveMat); parts.pave.receiveShadow = true; parts.pave.position.y = 0.004;

  // ------------------------------------------------------------------ the coping and the basin's walls
  const copeMat = new MeshStandardMaterial({ map: marble.map, normalMap: marble.normalMap, roughness: 0.62, metalness: 0, color: 0xe2ddd2 });
  const cope = [
    box(P0.x0 - c, P0.x1 + c, 0, P0.top, P0.z0 - c, P0.z0), box(P0.x0 - c, P0.x1 + c, 0, P0.top, P0.z1, P0.z1 + c),
    box(P0.x0 - c, P0.x0, 0, P0.top, P0.z0, P0.z1), box(P0.x1, P0.x1 + c, 0, P0.top, P0.z0, P0.z1),
  ].map((g) => planar(g, 1 / 6.4));
  // the inner walls, stained dark and green below the water
  const wall = [box(P0.x0, P0.x1, -0.7, P0.water + 0.02, P0.z0, P0.z0 + 0.02), box(P0.x0, P0.x1, -0.7, P0.water + 0.02, P0.z1 - 0.02, P0.z1),
    box(P0.x0, P0.x0 + 0.02, -0.7, P0.water + 0.02, P0.z0, P0.z1), box(P0.x1 - 0.02, P0.x1, -0.7, P0.water + 0.02, P0.z0, P0.z1)].map((g) => planar(g, 1 / 6.4));
  parts.cope = new Mesh(mergeGeometries(cope), copeMat); parts.cope.castShadow = parts.cope.receiveShadow = true;
  parts.wall = new Mesh(mergeGeometries(wall), new MeshStandardMaterial({ color: 0x3e4636, roughness: 0.9, metalness: 0 }));

  // ------------------------------------------------------------------ water-lily leaves and flowers in clusters
  {
    // a leaf: round with a narrow notch to the stalk, a faint dish and a wavy rim turned up a little; its face painted in
    // a canvas: dark waxy green, radial veins from the stalk, paler mottling, brown-red freckles and a thin yellowed rim
    const leafG = new CircleGeometry(1, 28, 0.16, Math.PI * 2 - 0.32); leafG.rotateX(-Math.PI / 2);
    { const p = leafG.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), d = Math.hypot(x, z), a = Math.atan2(z, x);
      p.setY(i, 0.03 * d * d + (d > 0.85 ? 0.05 * (d - 0.85) / 0.15 : 0) + 0.025 * d * Math.sin(a * 5 + 1)); } leafG.computeVertexNormals(); }
    const lc = document.createElement('canvas'); lc.width = lc.height = 256; const lg = lc.getContext('2d'), q = rng(4242);
    lg.fillStyle = '#4f6a2c'; lg.fillRect(0, 0, 256, 256);
    for (let k = 0; k < 260; k++) { const L = 0.75 + q() * 0.5; lg.fillStyle = `rgba(${Math.round(92 * L)},${Math.round(116 * L)},${Math.round(52 * L)},.35)`; lg.beginPath(); lg.arc(q() * 256, q() * 256, 4 + q() * 14, 0, 6.28); lg.fill(); }
    lg.strokeStyle = 'rgba(150,170,95,.45)'; lg.lineWidth = 1.4;
    for (let k = 0; k < 22; k++) { const a = 0.2 + k / 22 * (Math.PI * 2 - 0.4); lg.beginPath(); lg.moveTo(128, 128); lg.quadraticCurveTo(128 + Math.cos(a + 0.1) * 60, 128 - Math.sin(a + 0.1) * 60, 128 + Math.cos(a) * 126, 128 - Math.sin(a) * 126); lg.stroke(); }
    for (let k = 0; k < 90; k++) { lg.fillStyle = `rgba(${110 + q() * 40 | 0},${50 + q() * 30 | 0},30,${0.2 + q() * 0.3})`; lg.beginPath(); lg.arc(q() * 256, q() * 256, 1 + q() * 3, 0, 6.28); lg.fill(); }
    lg.strokeStyle = 'rgba(190,170,90,.7)'; lg.lineWidth = 4; lg.beginPath(); lg.arc(128, 128, 125, 0, 6.28); lg.stroke();
    const lt = new CanvasTexture(lc); lt.colorSpace = SRGBColorSpace; lt.anisotropy = 8;
    // r094, r050: tight colonies of small overlapping leaves (0.15-0.3 m), open water between them
    const clusters = [[42.2, 62.5, 2.0, 190], [44.5, 67.5, 1.7, 150], [41.0, 70.2, 1.2, 80], [47.0, 60.0, 1.1, 60], [43.0, 58.4, 0.9, 45], [46.2, 70.8, 1.1, 65]];
    const L = [];
    for (const [cx, cz, rad, n] of clusters) for (let k = 0; k < n; k++) {
      const a = R(0, 6.28), d = rad * Math.sqrt(r()), x = cx + Math.cos(a) * d * 1.2, z = cz + Math.sin(a) * d * 0.8;
      if (x < P0.x0 + 0.3 || x > P0.x1 - 0.3 || z < P0.z0 + 0.3 || z > P0.z1 - 0.3) continue;
      if (Math.hypot(x - 49.2, z - 65) < 1.7) continue;   // clear round the statue
      L.push([x, z, R(0.075, 0.15) * (r() < 0.2 ? 0.65 : 1), R(0, 6.28)]);
    }
    const lm = new InstancedMesh(leafG, new MeshStandardMaterial({ map: lt, roughness: 0.38, metalness: 0, side: DoubleSide }), L.length);
    const col = new Color();
    L.forEach(([x, z, s, a], i) => {
      po.position.set(x, P0.water + 0.006 + r() * 0.004, z); po.rotation.set(R(-0.04, 0.04), a, R(-0.04, 0.04)); po.scale.setScalar(s); po.updateMatrix(); lm.setMatrixAt(i, po.matrix);
      const t = r(); col.setRGB(0.62 + t * 0.3, 0.7 + t * 0.3, 0.6 + t * 0.25); if (r() < 0.12) col.setRGB(1.0, 0.72, 0.42); else if (r() < 0.15) col.setRGB(0.5, 0.6, 0.5); lm.setColorAt(i, col);
    });
    lm.receiveShadow = true; parts.lilies = lm;
    // the flowers: a cup of pointed petals, white with pink tips or pale pink
    const petal = new SphereGeometry(1, 6, 4); petal.scale(0.018, 0.008, 0.05); petal.translate(0, 0, 0.04);
    const pp = [];
    for (let k = 0; k < 10; k++) { const g = petal.clone(); g.rotateX(-0.6 - (k % 2) * 0.35); g.rotateY(k / 10 * Math.PI * 2 + (k % 2) * 0.3); pp.push(g.toNonIndexed()); }
    pp.push(new SphereGeometry(0.018, 6, 4).translate(0, 0.012, 0).toNonIndexed());
    for (const g of pp) { for (const kk of Object.keys(g.attributes)) if (!['position', 'normal'].includes(kk)) g.deleteAttribute(kk); }
    const fg = mergeGeometries(pp);
    const F = L.filter(() => r() < 0.12);
    const fm = new InstancedMesh(fg, new MeshStandardMaterial({ roughness: 0.6, metalness: 0, emissive: 0x000000 }), F.length);
    F.forEach(([x, z], i) => { po.position.set(x + R(-0.1, 0.1), P0.water + 0.02, z + R(-0.1, 0.1)); po.rotation.set(0, R(0, 6), 0); po.scale.setScalar(R(1.0, 1.35)); po.updateMatrix(); fm.setMatrixAt(i, po.matrix); fm.setColorAt(i, r() < 0.55 ? new Color(0.95, 0.93, 0.9) : new Color(0.95, 0.66, 0.74)); });
    parts.flowers = fm;
  }

  // ------------------------------------------------------------------ the small jet in front of the statue
  const JET = [46.9, 65.6];
  {
    const bud = new LatheGeometry([[0, 0], [0.09, 0.02], [0.11, 0.07], [0.08, 0.13], [0.03, 0.17], [0.0, 0.18]].map(([x, y]) => new Vector2(x, y)), 12);
    const m = new Mesh(bud, new MeshStandardMaterial({ color: 0xb8ae96, roughness: 0.6, metalness: 0 })); m.position.set(JET[0], P0.water - 0.05, JET[1]); parts.bud = m;
    const jc = document.createElement('canvas'); jc.width = 16; jc.height = 64; const jg = jc.getContext('2d');
    const gr = jg.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.25, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,.85)');
    jg.fillStyle = gr; jg.fillRect(0, 0, 16, 64);
    const jt = new CanvasTexture(jc); jt.colorSpace = SRGBColorSpace;
    // r094, r033: a short bubbling jet, wider and broken at its top, not a tall taper
    const jet = new Mesh(new CylinderGeometry(0.075, 0.03, 0.28, 10, 1, true).translate(0, 0.14, 0), new MeshBasicMaterial({ map: jt, transparent: true, depthWrite: false, opacity: 0.6, color: 0xe8eef0 }));
    jet.position.set(JET[0], P0.water + 0.12, JET[1]); parts.jet = jet;
  }

  // ------------------------------------------------------------------ the hedge behind, a bench before it, two lamp standards
  {
    const cv = document.createElement('canvas'); cv.width = cv.height = 256; const g = cv.getContext('2d'), q = rng(616);
    g.fillStyle = '#2a401f'; g.fillRect(0, 0, 256, 256);
    for (let k = 0; k < 5200; k++) { const L = 0.55 + q() * 0.75; g.fillStyle = `rgb(${Math.round(56 * L)},${Math.round(90 * L)},${Math.round(38 * L)})`; g.beginPath(); g.ellipse(q() * 256, q() * 256, 1.5 + q() * 2.5, 1 + q() * 1.5, q() * 3, 0, 6.28); g.fill(); }
    const ht = new CanvasTexture(cv); ht.colorSpace = SRGBColorSpace; ht.wrapS = ht.wrapT = 1000; ht.anisotropy = 8;
    // a clipped hedge of length len along z, h tall, its top rounded and a little uneven, darker at the foot
    const hedgeGeo = (len, h, seed) => {
      const hg = new BoxGeometry(1.0, h, len, 2, 4, Math.round(len * 0.8)), p = hg.attributes.position, uv = new Float32Array(p.count * 2), colA = new Float32Array(p.count * 3);
      for (let i = 0; i < p.count; i++) {
        let x = p.getX(i); const y = p.getY(i) + h / 2, z = p.getZ(i);
        const t = Math.max(0, (y - h * 0.67) / (h * 0.33)); x *= 1 - 0.25 * t * t;
        p.setXYZ(i, x + 0.04 * Math.sin(z * 1.7 + seed) * Math.sign(x), y + (y > h - 0.01 ? 0.03 * Math.sin(z * 2.3 + seed) : 0), z);
        uv[i * 2] = (z + x) * 1.2; uv[i * 2 + 1] = y * 1.2 + x * 0.6;
        const k = 0.5 + 0.5 * Math.min(1, y / h); colA[i * 3] = colA[i * 3 + 1] = colA[i * 3 + 2] = k;
      }
      hg.setAttribute('uv', new Float32BufferAttribute(uv, 2)); hg.setAttribute('color', new Float32BufferAttribute(colA, 3)); hg.computeVertexNormals();
      return hg;
    };
    // the tall hedge behind the statue (r050), and the low one across the pond's tomb end with a bench before it,
    // between the pond and the walk to the terrace (r082, r094)
    const h1 = hedgeGeo(38, 1.35, 0).translate(P0.hedge, -0.02, 65);
    const h2a = hedgeGeo(7.5, 1.0, 2).rotateY(Math.PI / 2).translate(41.2, -0.02, 54.2);
    const h2b = hedgeGeo(7.5, 1.0, 5).rotateY(Math.PI / 2).translate(51.3, -0.02, 54.2);
    const hg = mergeGeometries([h1, h2a, h2b]);
    parts.hedge = new Mesh(hg, new MeshStandardMaterial({ map: ht, roughness: 0.95, metalness: 0, vertexColors: true, color: 0xb8c4a8 }));
    parts.hedge.castShadow = parts.hedge.receiveShadow = true;
    const bench = mergeGeometries([box(-0.95, 0.95, 0.4, 0.5, -0.24, 0.24), box(-0.85, -0.65, 0, 0.4, -0.2, 0.2), box(0.65, 0.85, 0, 0.4, -0.2, 0.2)].map((q2) => planar(q2, 1 / 6.4)));
    const bench2 = bench.clone().translate(43.2, 0, 55.2);
    bench.rotateY(Math.PI / 2); bench.translate(P0.hedge - 1.2, 0, 76.5);
    parts.bench = new Mesh(mergeGeometries([bench, bench2]), copeMat); parts.bench.castShadow = true;
    // the lamp standards: a slim dark pole, a collar, and a tapered four-sided lantern with a cap
    const LH = 3.4;
    const pole = mergeGeometries([new CylinderGeometry(0.11, 0.14, 0.35, 8).translate(0, 0.175, 0), new CylinderGeometry(0.045, 0.06, LH, 8).translate(0, LH / 2, 0),
      new CylinderGeometry(0.11, 0.07, 0.08, 4).rotateY(Math.PI / 4).translate(0, LH + 0.04, 0), new CylinderGeometry(0.17, 0.13, 0.08, 4).rotateY(Math.PI / 4).translate(0, LH + 0.56, 0),
      new CylinderGeometry(0.0, 0.13, 0.14, 4).rotateY(Math.PI / 4).translate(0, LH + 0.67, 0)].map((q2) => { q2.deleteAttribute('uv'); return q2.toNonIndexed(); }));
    const glass = new CylinderGeometry(0.15, 0.1, 0.44, 4, 1).rotateY(Math.PI / 4).translate(0, LH + 0.3, 0);
    const spots = [[37.7, 59.5], [37.7, 74.8]];
    const pm = new InstancedMesh(pole, new MeshStandardMaterial({ color: 0x26282a, roughness: 0.5, metalness: 0.5 }), spots.length);
    const lanMat = new MeshStandardMaterial({ color: 0xd8d4c8, roughness: 0.2, metalness: 0, emissive: 0xffe6c0, emissiveIntensity: 0, transparent: true, opacity: 0.85 });
    const gm = new InstancedMesh(glass, lanMat, spots.length);
    spots.forEach(([x, z], i) => { po.position.set(x, 0, z); po.rotation.set(0, 0, 0); po.scale.setScalar(1); po.updateMatrix(); pm.setMatrixAt(i, po.matrix); gm.setMatrixAt(i, po.matrix); });
    pm.castShadow = true; parts.poles = pm; parts.lanterns = gm;
    const gc = document.createElement('canvas'); gc.width = gc.height = 64; const gg = gc.getContext('2d'), gr = gg.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,250,236,1)'); gr.addColorStop(0.2, 'rgba(255,232,196,.5)'); gr.addColorStop(0.55, 'rgba(255,205,150,.08)'); gr.addColorStop(1, 'rgba(255,190,120,0)');
    gg.fillStyle = gr; gg.fillRect(0, 0, 64, 64); const gt = new CanvasTexture(gc); gt.colorSpace = SRGBColorSpace;
    const pg = new BufferGeometry(); pg.setAttribute('position', new Float32BufferAttribute(spots.flatMap(([x, z]) => [x, LH + 0.3, z]), 3));
    parts.glow = new Points(pg, new PointsMaterial({ map: gt, size: 2.0, sizeAttenuation: true, transparent: true, depthWrite: false, blending: AdditiveBlending, color: 0xfff0d8, opacity: 0 }));
    parts._lan = lanMat;
  }
  const lan = parts._lan; delete parts._lan;
  for (const k of Object.keys(parts)) { parts[k].position.x += OX; parts[k].position.z += OZ; }
  return {
    parts,
    jet: [JET[0] + OX, JET[1] + OZ],
    update(t) { parts.jet.scale.set(1 + 0.08 * Math.sin(t * 7.3), 1 + 0.05 * Math.sin(t * 5.1 + 1), 1 + 0.08 * Math.sin(t * 6.1 + 2)); },
    setNight(lamp) { lan.emissiveIntensity = 2.0 * lamp; parts.glow.material.opacity = 0.85 * lamp; parts.glow.visible = lamp > 0.02; parts.jet.material.opacity = 0.6 - 0.25 * lamp; },
  };
}

// the planting round the pond: the row of ash and elm behind the hedge (r050), a few more beyond, two clipped trees
export function pondPlants() {
  const r = rng(77), R = (a, b) => a + r() * (b - a), L = [];
  for (let z = 45; z < 89; z += R(4.5, 6.5)) L.push({ kind: r() < 0.6 ? 'ash' : 'elm', x: R(57, 59.5), y: 0, z, h: R(13, 17), tint: r() < 0.5 ? [0.17, 0.27, 0.1] : [0.16, 0.25, 0.1], wk: R(0.85, 1.0) });
  for (let z = 41; z < 93; z += R(7, 10)) L.push({ kind: r() < 0.5 ? 'eldar' : 'ash', x: R(63, 68), y: 0, z, h: R(14, 19), tint: [0.1, 0.17, 0.09] });
  // the same rows run on north past the pond's tomb end and a third stands behind, so the crowns overlap in layers
  // behind the statue with no lawn horizon showing between them (r050, r092; CODEX 4)
  for (let z = 20; z < 47; z += R(4.5, 6.5)) L.push({ kind: r() < 0.6 ? 'ash' : 'elm', x: R(56.5, 60), y: 0, z, h: R(13, 17), tint: r() < 0.5 ? [0.17, 0.27, 0.1] : [0.15, 0.24, 0.09], wk: R(0.85, 1.0) });
  for (let z = 12; z < 95; z += R(5.5, 8)) L.push({ kind: r() < 0.55 ? 'ash' : r() < 0.5 ? 'elm' : 'eldar', x: R(70, 76), y: 0, z, h: R(15, 20), tint: [0.13, 0.21, 0.09] });
  // across the paving toward the terrace, two small clipped trees in pits (r050)
  L.push({ kind: 'ball', x: 31.5, y: 0, z: 26, h: 3.2, tint: [0.18, 0.31, 0.12] }, { kind: 'ball', x: 33.5, y: 0, z: 79.5, h: 3.0, tint: [0.18, 0.31, 0.12] });
  for (const p of L) { p.x += OX; p.z += OZ; }
  return L;
}

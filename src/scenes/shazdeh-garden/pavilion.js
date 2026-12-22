// The upper pavilion (the residence) of Shazdeh Garden, as seen up the axis from the gate (r35-r39, r46): a white
// lime-plastered building on a plinth over the upper pool's terrace. The central block (10.7 m wide, ~9.6 m over its
// porch) has two storeys of three round arches: above, the great arched orsi window (a wooden sash, its head a
// sunburst fan of muntins with a few coloured panes) behind a wooden balustrade, flanked by two narrower arches with
// small orsis; below, a great arched wooden door with its own fan and two narrow arched doors. Low one-storey wings
// (4.25 m) run out either side under wooden balustrades, each with deep arched alcoves holding three small arched
// doors, plain panels with recessed frames, and on the roof a little half-domed kiosk; brown brick copings edge the
// roofs. Measured from r35 with people on the porch as the scale (NOTES.md). Front faces -z... i.e. toward the camera.
import {
  Shape, Path, ExtrudeGeometry, BoxGeometry, PlaneGeometry, SphereGeometry, CylinderGeometry, Mesh, MeshStandardMaterial,
  CanvasTexture, SRGBColorSpace, ClampToEdgeWrapping, Group, Color, Vector2, Float32BufferAttribute, InstancedMesh, Object3D,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng } from '../../tex.js';
import { plasterTextures, KAH_M } from './tex.js';
import { PAV, COURT } from "./layout.js";
const TOP = COURT.y;

const box = (xa, xb, ya, yb, za, zb) => { const g = new BoxGeometry(xb - xa, yb - ya, za - zb); g.translate((xa + xb) / 2, (ya + yb) / 2, (za + zb) / 2); return g.toNonIndexed(); };
// a round-headed opening, w wide, its sill at y0 and its crown at apex
function arch(p, cx, w, y0, apex) {
  const r = w / 2, spring = apex - r;
  p.moveTo(cx - r, y0); p.lineTo(cx + r, y0); p.lineTo(cx + r, spring);
  p.absarc(cx, spring, r, 0, Math.PI, false); p.lineTo(cx - r, y0);
  return p;
}
function planarUV(g, size) {
  const p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i)) > 0.6, ay = Math.abs(n.getY(i)) > 0.6;
    uv[i * 2] = (ax ? p.getZ(i) : p.getX(i)) / size; uv[i * 2 + 1] = (ay ? p.getZ(i) : p.getY(i)) / size;
  }
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); return g;
}

// the wooden joinery: an orsi (or a door), W x H metres, round-headed; the fan of muntins radiating from the springing
// line, small panes in the fan, a grid below. Coloured glass in some panes (red, blue, amber, green); a glow canvas for
// the night (light through the glass).
function joinery(W, H, { door = false, seed = 1 } = {}) {
  const PX = 110, CW = Math.max(32, Math.round(W * PX)), CH = Math.max(32, Math.round(H * PX)), r = rng(seed);
  const ca = document.createElement('canvas'); ca.width = CW; ca.height = CH;
  const cg = document.createElement('canvas'); cg.width = CW; cg.height = CH;
  const a = ca.getContext('2d'), g = cg.getContext('2d');
  const X = (x) => (x / W) * CW, Y = (y) => (1 - y / H) * CH, rad = W / 2, spring = H - rad;
  a.fillStyle = '#4a2e1c'; a.fillRect(0, 0, CW, CH); g.fillStyle = '#000'; g.fillRect(0, 0, CW, CH);
  const glass = ['#1d2228', '#2a1412', '#121c30', '#2e2410', '#16241a'], glow = ['#ffe2b0', '#ff5a3a', '#5a86ff', '#ffc848', '#70d080'];
  const pane = (poly, k) => {
    for (const [ctx, c] of [[a, glass[k]], [g, glow[k]]]) { ctx.fillStyle = c; ctx.beginPath(); poly.forEach(([x, y], i) => (i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y)))); ctx.closePath(); ctx.fill(); }
  };
  const mull = 0.045;
  // the fan: rings of wedge panes round the middle of the springing line
  for (let j = 0, r0 = 0.18; r0 < rad - 0.08; j++) {
    const r1 = Math.min(rad - 0.08, r0 + (j === 0 ? 0.3 : 0.34)), n = 5 + j * 4;
    for (let i = 0; i < n; i++) {
      const t0 = Math.PI * i / n + mull / r1, t1 = Math.PI * (i + 1) / n - mull / r1, poly = [];
      for (let k = 0; k <= 3; k++) { const t = t0 + (t1 - t0) * k / 3; poly.push([W / 2 + Math.cos(t) * (r0 + mull), spring + Math.sin(t) * (r0 + mull)]); }
      for (let k = 3; k >= 0; k--) { const t = t0 + (t1 - t0) * k / 3; poly.push([W / 2 + Math.cos(t) * (r1 - mull), spring + Math.sin(t) * (r1 - mull)]); }
      const k = (i + j) % 4 === 1 ? 1 + Math.floor(r() * 4) : 0;
      pane(poly, door ? 0 : k);
    }
    r0 = r1;
  }
  // the frame of the head and the transom
  a.strokeStyle = '#2e1a0e'; a.lineWidth = 0.09 * PX; a.beginPath(); a.arc(X(W / 2), Y(spring), (rad - 0.05) / W * CW, Math.PI, 0); a.stroke();
  a.fillStyle = '#3a2214'; a.fillRect(0, Y(spring) - 0.05 * PX, CW, 0.1 * PX);
  // below: sashes (or door leaves), a grid of small panes over panels
  const leaves = W > 2.5 ? 4 : 2, lw = W / leaves;
  for (let i = 0; i < leaves; i++) {
    const x0 = i * lw + 0.05, x1 = (i + 1) * lw - 0.05;
    const gy0 = door ? spring * 0.45 : spring * 0.3, gy1 = spring - 0.1;
    const nx = 2, ny = Math.max(3, Math.round((gy1 - gy0) / 0.3));
    for (let yy = 0; yy < ny; yy++) for (let xx = 0; xx < nx; xx++) {
      const cw = (x1 - x0 - 0.06) / nx, ch = (gy1 - gy0) / ny, px0 = x0 + 0.03 + xx * cw + 0.025, py0 = gy0 + yy * ch + 0.025;
      const k = door ? 0 : yy === ny - 1 && r() < 0.5 ? 1 + Math.floor(r() * 4) : 0;
      pane([[px0, py0], [px0 + cw - 0.05, py0], [px0 + cw - 0.05, py0 + ch - 0.05], [px0, py0 + ch - 0.05]], k);
    }
    // panels below the glazing
    a.fillStyle = '#5a3822'; a.fillRect(X(x0 + 0.06), Y(gy0 - 0.06), (x1 - x0 - 0.12) / W * CW, (gy0 - 0.12) / H * CH);
    a.strokeStyle = '#2a170b'; a.lineWidth = 2; a.strokeRect(X(x0 + 0.1), Y(gy0 - 0.1), (x1 - x0 - 0.2) / W * CW, (gy0 - 0.2) / H * CH);
    a.strokeStyle = '#26160b'; a.lineWidth = 0.05 * PX; a.strokeRect(X(x0), Y(spring), (x1 - x0) / W * CW, spring / H * CH);
  }
  // weathering: the wood greyed by sun, dust in the lower panels
  for (let k = 0; k < 300; k++) { a.fillStyle = `rgba(${r() < 0.5 ? '170,140,110' : '18,10,5'},${0.03 + r() * 0.05})`; a.fillRect(r() * CW, r() * CH, 1 + r() * 2, 5 + r() * 30); }
  const t = new CanvasTexture(ca), tg = new CanvasTexture(cg);
  for (const x of [t, tg]) { x.colorSpace = SRGBColorSpace; x.wrapS = x.wrapT = ClampToEdgeWrapping; x.anisotropy = 4; }
  return { map: t, glow: tg };
}

export function pavilion(U) {
  const group = new Group(), r = rng(611);
  const yP = PAV.y;                       // the porch / plinth top
  const zC = PAV.z - 2.6, zW = zC - 0.9;  // the central block's face, the wings' face (set back)
  const DEPTH = 10, WING = 26.5, HC = 9.6, HW = 4.25;

  const pt = plasterTextures(512);
  const plaster = new MeshStandardMaterial({ map: pt.map, normalMap: pt.normalMap, roughness: 0.92, metalness: 0, color: 0xf6ecda, normalScale: new Vector2(0.6, 0.6) });
  // weathering and the night's floodlights from world position: grime low down and under the copings, dust in the
  // reveals; by night uplights wash the face from its foot (warm, r25, r26, r42)
  plaster.onBeforeCompile = (sh) => {
    sh.uniforms.uLamp = U.uLamp; sh.uniforms.uLampCol = U.uLampCol;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWPp;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWPp = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vWPp; uniform float uLamp; uniform vec3 uLampCol;
      float hP(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }`)
      .replace('#include <map_fragment>', `#include <map_fragment>
      float hgt = vWPp.y - ${yP.toFixed(2)};
      float grime = smoothstep(0.9, 0.0, hgt) * 0.16 + smoothstep(0.0, 0.6, hgt) * 0.0;
      float streak = smoothstep(0.55, 1.0, hP(vec2(floor(vWPp.x * 3.0), 1.0))) * 0.07 * smoothstep(${(HC - 2).toFixed(1)}, ${HC.toFixed(1)}, hgt);
      diffuseColor.rgb *= 1.0 - grime - streak;`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      if (uLamp > 0.001) {
        float wash = 0.55 + 0.75 * exp(-max(hgt, 0.0) / 3.2);
        totalEmissiveRadiance += uLamp * uLampCol * diffuseColor.rgb * wash * 0.95;
      }`);
  };
  plaster.customProgramCacheKey = () => 'shz-plaster';
  const shade = new MeshStandardMaterial({ map: pt.map, color: 0xb9b2a4, roughness: 0.95, metalness: 0 });
  shade.onBeforeCompile = (sh) => {
    sh.uniforms.uLamp = U.uLamp; sh.uniforms.uLampCol = U.uLampCol;
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uLamp; uniform vec3 uLampCol;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += uLamp * uLampCol * diffuseColor.rgb * 0.75;');
  };
  shade.customProgramCacheKey = () => 'shz-shade';
  const brick = new MeshStandardMaterial({ color: 0x8a5a3c, roughness: 0.9, metalness: 0 });
  const wood = new MeshStandardMaterial({ color: 0x4a2c1a, roughness: 0.8, metalness: 0 });

  const walls = [], recess = [], bricks = [], rails = [];
  // ------------------------------------------------------------------ the central block
  {
    const s = new Shape(); s.moveTo(-5.35, 0); s.lineTo(5.35, 0); s.lineTo(5.35, HC); s.lineTo(-5.35, HC); s.lineTo(-5.35, 0);
    const ops = [[0, 3.45, 4.6, 8.26], [-2.95, 1.38, 4.6, 7.6], [2.95, 1.38, 4.6, 7.6], [0, 3.45, 0, 3.8], [-2.95, 1.27, 0, 3.2], [2.95, 1.27, 0, 3.2]];
    for (const [cx, w, y0, ap] of ops) s.holes.push(arch(new Path(), cx, w, y0, ap));
    const g = new ExtrudeGeometry(s, { depth: 0.7, bevelEnabled: false, curveSegments: 14 });
    g.translate(0, yP, zC - 0.7); walls.push(g);
    // the block behind its face, and its sides
    walls.push(box(-5.35, 5.35, yP, yP + HC, zC - 0.7, zC - DEPTH));
    // the reveals' backs (dark, deep inside) and the joinery set 0.35 m in
    for (const [cx, w, y0, ap] of ops) {
      recess.push(box(cx - w / 2, cx + w / 2, yP + y0, yP + ap, zC - 1.4, zC - 1.5));
      const J = joinery(w, ap - y0, { door: y0 === 0, seed: 7 + Math.round(cx * 10 + y0) });
      const m = new MeshStandardMaterial({ map: J.map, emissive: 0xffffff, emissiveMap: J.glow, emissiveIntensity: 0, roughness: 0.7, metalness: 0 });
      m.userData.glow = y0 === 0 ? 0.6 : 1.0;
      // the opening's outline: only the arch shows the joinery
      const sh = new Shape(); arch(sh, 0, w, 0, ap - y0);
      const pg = new ExtrudeGeometry(sh, { depth: 0.02, bevelEnabled: false, curveSegments: 14 });
      const p = pg.attributes.position, uv = new Float32Array(p.count * 2);
      for (let i = 0; i < p.count; i++) { uv[i * 2] = (p.getX(i) + w / 2) / w; uv[i * 2 + 1] = p.getY(i) / (ap - y0); }
      pg.setAttribute('uv', new Float32BufferAttribute(uv, 2));
      const mesh = new Mesh(pg, m); mesh.position.set(cx, yP + y0, zC - 0.42); group.add(mesh);
      group.userData.joinery = (group.userData.joinery || []).concat(m);
      // a moulded plaster frame round the arch (a thin raised band)
      const fr = new Shape(); arch(fr, 0, w + 0.36, -0.001, ap - y0 + 0.18); fr.holes.push(arch(new Path(), 0, w, 0, ap - y0));
      const fg = new ExtrudeGeometry(fr, { depth: 0.08, bevelEnabled: false, curveSegments: 14 }); fg.translate(cx, yP + y0, zC); walls.push(fg);
    }
    // the upper floor's balcony slab and its wooden balustrades in the three upper arches
    walls.push(box(-5.6, 5.6, yP + 4.45, yP + 4.62, zC + 0.25, zC - 0.7));
    for (const [cx, w] of [[0, 3.45], [-2.95, 1.38], [2.95, 1.38]]) {
      rails.push(box(cx - w / 2, cx + w / 2, yP + 5.45, yP + 5.53, zC - 0.12, zC - 0.22), box(cx - w / 2, cx + w / 2, yP + 4.62, yP + 4.7, zC - 0.12, zC - 0.22));
      for (let x = cx - w / 2 + 0.06; x < cx + w / 2; x += 0.13) rails.push(box(x - 0.025, x + 0.025, yP + 4.7, yP + 5.45, zC - 0.14, zC - 0.2));
    }
    // the roof's brick coping and a low stepped crest over the middle
    bricks.push(box(-5.45, 5.45, yP + HC, yP + HC + 0.16, zC + 0.1, zC - DEPTH - 0.1));
    walls.push(box(-1.8, 1.8, yP + HC + 0.16, yP + HC + 0.42, zC + 0.02, zC - 0.4));
    bricks.push(box(-1.85, 1.85, yP + HC + 0.42, yP + HC + 0.5, zC + 0.06, zC - 0.44));
    // pilaster strips at the block's corners
    for (const s of [1, -1]) walls.push(box(s > 0 ? 5.0 : -5.4, s > 0 ? 5.4 : -5.0, yP, yP + HC, zC + 0.1, zC - 0.2));
  }
  // ------------------------------------------------------------------ the wings
  for (const s of [1, -1]) {
    const [wa, wb] = s > 0 ? [5.35, WING] : [-WING, -5.35];
    const sh = new Shape(); sh.moveTo(wa, 0); sh.lineTo(wb, 0); sh.lineTo(wb, HW); sh.lineTo(wa, HW); sh.lineTo(wa, 0);
    const alcoves = [7.1, 14.6, 21.6];
    for (const c of alcoves) sh.holes.push(arch(new Path(), s * c, 3.45, 0, 3.5));
    const g = new ExtrudeGeometry(sh, { depth: 0.6, bevelEnabled: false, curveSegments: 12 });
    g.translate(0, yP, zW - 0.6); walls.push(g);
    walls.push(box(...(s > 0 ? [5.35, WING] : [-WING, -5.35]), yP, yP + HW, zW - 0.6, zC - DEPTH));
    for (const c0 of alcoves) {
      const c = s * c0;
      // the alcove: 1.3 m deep, its back wall with three small arched doors
      recess.push(box(c - 1.72, c + 1.72, yP, yP + 3.5, zW - 1.9, zW - 2.0));
      for (const side of [-1, 1]) recess.push(box(c + side * 1.72 - 0.05, c + side * 1.72 + 0.05, yP, yP + 3.5, zW - 0.6, zW - 1.95));
      recess.push(box(c - 1.72, c + 1.72, yP + 3.45, yP + 3.55, zW - 0.6, zW - 1.95));
      const J = joinery(0.82, 2.3, { door: true, seed: 40 + Math.round(c0) });
      const m = new MeshStandardMaterial({ map: J.map, emissive: 0xffffff, emissiveMap: J.glow, emissiveIntensity: 0, roughness: 0.75, metalness: 0 });
      m.userData.glow = 0.5; group.userData.joinery.push(m);
      for (const dx of [-1.08, 0, 1.08]) {
        const dsh = new Shape(); arch(dsh, 0, 0.82, 0, 2.3);
        const dg = new ExtrudeGeometry(dsh, { depth: 0.02, bevelEnabled: false, curveSegments: 10 });
        const p = dg.attributes.position, uv = new Float32Array(p.count * 2);
        for (let i = 0; i < p.count; i++) { uv[i * 2] = (p.getX(i) + 0.41) / 0.82; uv[i * 2 + 1] = p.getY(i) / 2.3; }
        dg.setAttribute('uv', new Float32BufferAttribute(uv, 2));
        const dm = new Mesh(dg, m); dm.position.set(c + dx, yP, zW - 1.88); group.add(dm);
      }
      const fr = new Shape(); arch(fr, 0, 3.8, -0.001, 3.68); fr.holes.push(arch(new Path(), 0, 3.45, 0, 3.5));
      const fg = new ExtrudeGeometry(fr, { depth: 0.07, bevelEnabled: false, curveSegments: 12 }); fg.translate(c, yP, zW); walls.push(fg);
    }
    // recessed panels in the plain stretches
    for (const c0 of [10.85, 18.1]) { const c = s * c0; recess.push(box(c - 1.3, c + 1.3, yP + 0.5, yP + 3.4, zW + 0.0, zW - 0.08)); walls.push(box(c - 1.45, c + 1.45, yP + 0.35, yP + 0.5, zW + 0.06, zW - 0.05), box(c - 1.45, c + 1.45, yP + 3.4, yP + 3.55, zW + 0.06, zW - 0.05)); }
    // the roof's coping and the wooden balustrade along its front
    const [xa, xb] = s > 0 ? [5.35, WING] : [-WING, -5.35];
    bricks.push(box(xa, xb, yP + HW, yP + HW + 0.14, zW + 0.08, zC - DEPTH));
    rails.push(box(xa, xb, yP + HW + 0.78, yP + HW + 0.86, zW - 0.05, zW - 0.15));
    for (let x = xa + 0.1; x < xb; x += 0.16) rails.push(box(x - 0.025, x + 0.025, yP + HW + 0.14, yP + HW + 0.78, zW - 0.07, zW - 0.13));
    for (let x = xa + 1.6; x < xb; x += 3.2) rails.push(box(x - 0.07, x + 0.07, yP + HW + 0.14, yP + HW + 0.9, zW - 0.03, zW - 0.17));
    // the half-domed kiosk on the roof (r35: a drum with a dome cut flat at the back)
    const kc = s * 9.95, kz = zW - 1.9;
    walls.push(box(kc - 1.35, kc + 1.35, yP + HW + 0.14, yP + HW + 1.05, kz + 1.3, kz - 1.3));
    const dome = new SphereGeometry(1.35, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2); dome.scale(1, 0.85, 1); dome.translate(kc, yP + HW + 1.05, kz);
    walls.push(dome.toNonIndexed());
    for (const dx of [-1.35, 1.35]) { const f = new CylinderGeometry(0.03, 0.09, 0.55, 6); f.translate(kc + dx, yP + HW + 1.33, kz + 1.3); walls.push(f.toNonIndexed()); }
    // a chimney stack
    if (s > 0) walls.push(box(14.2, 14.7, yP + HW, yP + HW + 1.3, zW - 3.0, zW - 3.5));
    // the wing's end: a taller block
    walls.push(box(...(s > 0 ? [WING - 3.2, WING] : [-WING, -WING + 3.2]), yP + HW, yP + 6.0, zW + 0.0, zC - DEPTH));
  }
  // ------------------------------------------------------------------ the plinth, the porch and its steps
  {
    walls.push(box(-WING - 0.5, WING + 0.5, TOP - 0.2, yP, PAV.z, zC - DEPTH));
    bricks.push(box(-WING - 0.55, WING + 0.55, yP - 0.06, yP + 0.04, PAV.z + 0.06, PAV.z - 0.3));
    // the porch's wooden balustrade along the front of the central block, open in the middle for the steps down
    for (const [xa, xb] of [[-6.4, -2.2], [2.2, 6.4]]) {
      rails.push(box(xa, xb, yP + 0.86, yP + 0.94, PAV.z - 0.15, PAV.z - 0.25));
      for (let x = xa + 0.08; x < xb; x += 0.15) rails.push(box(x - 0.025, x + 0.025, yP, yP + 0.86, PAV.z - 0.17, PAV.z - 0.23));
    }
    // steps down from the porch on the axis (a fall of water beside them into the upper pool's head basin, r35)
    for (let j = 0; j < 7; j++) walls.push(box(-2.1, -1.0, TOP + j * 0.2, TOP + (j + 1) * 0.2, PAV.z + 2.24 - j * 0.32, PAV.z), box(1.0, 2.1, TOP + j * 0.2, TOP + (j + 1) * 0.2, PAV.z + 2.24 - j * 0.32, PAV.z));
  }

  const mk = (list, mat, uv = true) => { const g = mergeGeometries(list.map((x) => (uv ? planarUV(x, KAH_M) : x))); const m = new Mesh(g, mat); m.castShadow = m.receiveShadow = true; group.add(m); return m; };
  mk(walls, plaster); mk(recess, shade); mk(bricks, brick, false); mk(rails, wood, false);
  return {
    group,
    setNight(lamp) { for (const m of group.userData.joinery) m.emissiveIntensity = lamp * m.userData.glow * 1.4; },
  };
}
void Color; void PlaneGeometry; void InstancedMesh; void Object3D;

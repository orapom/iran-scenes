// The bridge itself, in its own frame: x runs along the bridge from the north end (x = 0) to the south end
// (x ≈ -298), y is up from the water, z = 0 is the upstream face we look at and z = -13.75 the downstream face.
//
// Real layout (from photos and the plan): 33 pointed arches on the lower storey, the three at the north end wider,
// on stone piers that stand on stone footings at the water; the regular piers carry a gabled stone-and-brick
// buttress on the upstream side. A brick string course, then the upper storey: on each face a row of tall pointed
// niches, two over every span, each set in a shallow rectangular frame, with a small arched door at the back into the
// covered side passage. A plain parapet and coping on top. Two round stone towers stand against the face, one at the
// north end and one over the pier after the three wide spans. Grey-cream limestone up to ~1.6 m, honey brick above.
//
// One material for everything: bricks and stones are laid by the shader in bridge coordinates (no UVs to stretch),
// so courses stay level and continuous over piers, soffits and niches; it also darkens the deep vaults and niches
// (they see little sky) and, by night, lights them warm from inside like the real floodlights.
import {
  Shape, Path, ExtrudeGeometry, BoxGeometry, CylinderGeometry, Mesh, Group, MeshStandardMaterial, Color, Vector3, Matrix3,
  PlaneGeometry, CanvasTexture, SRGBColorSpace,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { BRICK_M, STONE_M } from './tex.js';

export const W = 13.75;        // deck width
export const TOP = 13.3;       // top of the parapet above the water
const BODY = 7.2;              // top of the lower storey
const NICHE_FLOOR = 7.75, NICHE_APEX = 12.35, FRAME_D = 0.3, NICHE_D = 1.5, BACK_D = 0.6;

// two-centred pointed arch: centres c = 0.22 w in from the sides, apex 0.686 w above the springing
function archPts(xa, xb, yb, spring, seg = 14) {
  const w = xb - xa, m = (xa + xb) / 2, c = 0.22 * w, r = w / 2 + c, ta = Math.acos(-c / r), pts = [[xa, yb], [xa, spring]];
  for (let i = 1; i <= seg; i++) { const t = Math.PI + (ta - Math.PI) * i / seg; pts.push([m + c + r * Math.cos(t), spring + r * Math.sin(t)]); }
  const tb = Math.acos(c / r);
  for (let i = 1; i <= seg; i++) { const t = tb - tb * i / seg; pts.push([m - c + r * Math.cos(t), spring + r * Math.sin(t)]); }
  pts.push([xb, yb]);
  return pts;
}
const holeOf = (pts) => { const h = new Path(); h.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) h.lineTo(pts[i][0], pts[i][1]); h.closePath(); return h; };
function wall(x0, x1, y0, y1, holes, z0, depth) { // a slab from z0 back to z0 - depth, with holes through it
  const s = new Shape(); s.moveTo(x0, y0); s.lineTo(x1, y0); s.lineTo(x1, y1); s.lineTo(x0, y1); s.closePath();
  for (const h of holes) s.holes.push(holeOf(h));
  const g = new ExtrudeGeometry(s, { depth, bevelEnabled: false, steps: 1, curveSegments: 1 });
  g.translate(0, 0, z0 - depth);
  return g;
}
const box = (x0, x1, y0, y1, z0, z1) => { const g = new BoxGeometry(Math.abs(x1 - x0), y1 - y0, Math.abs(z1 - z0)); g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); return g; };
function gabled(cx, wdt, y0, y1, peak, z0, depth) { // a buttress: front face a pentagon (gable on top), back into the wall
  const s = new Shape(), a = cx - wdt / 2, b = cx + wdt / 2;
  s.moveTo(a, y0); s.lineTo(b, y0); s.lineTo(b, y1); s.lineTo(cx, peak); s.lineTo(a, y1); s.closePath();
  const g = new ExtrudeGeometry(s, { depth, bevelEnabled: false }); g.translate(0, 0, z0 - depth); return g;
}

// the plan: spans (openings) and piers from the north end southward
export function layout() {
  const spans = [], piers = [];
  let x = -7.0;                             // north abutment
  for (let i = 0; i < 33; i++) {
    const w = i < 3 ? 6.4 : 5.2, spring = i < 3 ? 1.9 : 2.3;
    spans.push({ xa: x - w, xb: x, spring, wide: i < 3 });
    x -= w;
    if (i < 32) { const p = i < 2 ? 4.0 : i === 2 ? 4.4 : 3.3; piers.push({ xa: x - p, xb: x, c: x - p / 2, wide: i < 3, tower: i === 2 }); x -= p; }
  }
  const end = x - 7.5;                      // south abutment
  return { spans, piers, end };
}

export function bridgeGeometry() {
  const L = layout(), { spans, piers, end } = L, parts = { brick: [], stone: [], grille: [] };
  const B = parts.brick;
  // lower storey: one slab through the whole width with the 33 vaults cut through it
  B.push(wall(end, 0, -1.5, BODY, spans.map((s) => archPts(s.xa, s.xb, -1.2, s.spring, 16)), 0, W));
  // footings in front of every pier (stone, just above the water), and on the regular piers a gabled buttress
  for (const p of piers) {
    parts.stone.push(box(p.xa - 0.2, p.xb + 0.2, -1.2, 1.05, 0, 1.15));
    parts.stone.push(box(p.xa - 0.2, p.xb + 0.2, -1.2, 1.05, -W - 1.15, -W)); // downstream footings (seen through the vaults)
    if (!p.wide) B.push(gabled(p.c, 1.9, 1.05, 3.5, 4.55, 1.0, 1.0));
    else if (!p.tower) parts.grille.push({ x: p.c, y: 3.1, w: 0.95, h: 1.55 });
  }
  // string course
  B.push(box(end, 0, 7.0, 7.32, 0, 0.14));
  // upper storey: niches over every span, two per bay (pier centre to pier centre)
  const centres = [-3.5, ...piers.map((p) => p.c), end + 3.5];
  const frames = [], niches = [], doors = [];
  for (let i = 0; i < centres.length - 1; i++) {
    const a = centres[i], b = centres[i + 1], pitch = a - b, n = pitch > 13 ? 3 : 2, slot = pitch / n;
    for (let k = 0; k < n; k++) {
      const m = a - slot * (k + 0.5), w = Math.min(3.7, slot - 1.3), spring = NICHE_APEX - 0.686 * w;
      frames.push([[m - w / 2 - 0.24, NICHE_FLOOR], [m + w / 2 + 0.24, NICHE_FLOOR], [m + w / 2 + 0.24, NICHE_APEX + 0.32], [m - w / 2 - 0.24, NICHE_APEX + 0.32]]);
      niches.push(archPts(m - w / 2, m + w / 2, NICHE_FLOOR, spring, 12));
      const dw = Math.min(1.0, w * 0.32); doors.push(archPts(m - dw / 2, m + dw / 2, NICHE_FLOOR, NICHE_FLOOR + 1.75, 6));
    }
  }
  B.push(wall(end, 0, BODY, TOP, frames, 0, FRAME_D));
  B.push(wall(end, 0, BODY, TOP, niches, -FRAME_D, NICHE_D));
  B.push(wall(end, 0, BODY, TOP, doors, -FRAME_D - NICHE_D, BACK_D));
  const zc = -FRAME_D - NICHE_D - BACK_D;   // the covered side passage behind, then its inner wall and roof
  B.push(box(end, 0, BODY, NICHE_FLOOR, zc, zc - 1.3));
  B.push(box(end, 0, BODY, TOP, zc - 1.3, zc - 1.9));
  B.push(box(end, 0, 11.3, TOP, zc, zc - 1.3));
  // coping along the top
  B.push(box(end, 0, TOP, TOP + 0.14, 0.08, zc - 1.9));
  // the abutments at both ends close the slab off toward the banks
  B.push(box(0, 16, -1.5, TOP, 0, -W), box(end - 16, end, -1.5, TOP, 0, -W));

  // round stone towers: at the north end and over the pier after the three wide spans
  const towers = [];
  for (const x of [-3.5, piers[2].c]) {
    const g = new CylinderGeometry(1.75, 1.8, TOP + 1.7, 40, 1, false); g.translate(x, (TOP + 1.7) / 2 - 1.5, 0.95);
    const cap = new CylinderGeometry(1.86, 1.86, 0.18, 40); cap.translate(x, TOP + 0.26, 0.95);
    towers.push(g, cap);
  }
  return { L, brick: mergeGeometries([...B, ...parts.stone].map((g) => g.index ? g.toNonIndexed() : g)), tower: mergeGeometries(towers.map((g) => g.toNonIndexed())), grilles: parts.grille };
}

// The masonry material: MeshStandardMaterial with the colour, normal and roughness looked up in bridge coordinates.
export function masonryMaterial(tex, U, { tower = false, towerX = [-3.5, -36.4] } = {}) {
  const m = new MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0 });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U, { tBrick: { value: tex.brick.map }, nBrick: { value: tex.brick.normalMap }, tStone: { value: tex.stone.map }, nStone: { value: tex.stone.normalMap }, tNoise: { value: tex.noise } });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLp; varying vec3 vLn; varying vec3 vWp;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvLp = position; vLn = objectNormal; vWp = (modelMatrix * vec4(position, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      uniform sampler2D tBrick, nBrick, tStone, nStone, tNoise; uniform mat3 uBridgeRot; uniform float uLamp, uNight; uniform vec3 uLampCol;
      varying vec3 vLp; varying vec3 vLn; varying vec3 vWp;
      vec2 mUv; vec3 mT, mB; float mStone; vec4 mAlb; vec3 mNrm; float mAO; float mGlow;`)
      .replace('#include <map_fragment>', `
      {
        vec3 n = normalize(vLn), an = abs(n), p = vLp;
        ${tower ? `
          // around the tower (its centre is the nearest of the two)
          float cx = abs(p.x - (${towerX[0].toFixed(2)})) < 6.0 ? ${towerX[0].toFixed(2)} : ${towerX[1].toFixed(2)};
          vec2 d = vec2(p.x - cx, p.z - 0.95); float ang = atan(d.y, d.x);
          mUv = vec2(ang * 1.78, p.y); mT = vec3(-sin(ang), 0.0, cos(ang)); mB = vec3(0.0, 1.0, 0.0);
          if (an.y > 0.9) { mUv = p.xz; mT = vec3(1.0, 0.0, 0.0); mB = vec3(0.0, 0.0, 1.0); }
          mStone = 1.0;` : `
          if (an.z >= an.x && an.z >= an.y) { mUv = p.xy; mT = vec3(1.0, 0.0, 0.0); mB = vec3(0.0, 1.0, 0.0); }
          else if (an.x >= an.y) { mUv = p.zy; mT = vec3(0.0, 0.0, 1.0); mB = vec3(0.0, 1.0, 0.0); }
          else { mUv = p.xz; mT = vec3(1.0, 0.0, 0.0); mB = vec3(0.0, 0.0, 1.0); }
          mStone = step(p.y, 1.6);`}
        vec4 nz = texture2D(tNoise, vLp.xy * 0.021 + vLp.z * 0.013);
        vec4 nz2 = texture2D(tNoise, mUv * 0.11 + 0.37);
        if (mStone > 0.5) { mAlb = texture2D(tStone, mUv / ${STONE_M.toFixed(2)} + vec2(0.0, 0.0)); mNrm = texture2D(nStone, mUv / ${STONE_M.toFixed(2)}).xyz; }
        else { mAlb = texture2D(tBrick, mUv / ${BRICK_M.toFixed(2)}); mNrm = texture2D(nBrick, mUv / ${BRICK_M.toFixed(2)}).xyz; }
        vec3 c = mAlb.rgb;
        // weathering: broad blotches, rain streaks running down from the coping and the niche sills
        c *= 0.8 + 0.4 * nz.r;
        c = mix(c, c.ggg * vec3(1.0, 0.97, 0.9), 0.35 * smoothstep(0.45, 0.75, nz2.b)); // greyer, dustier patches
        c *= 0.9 + 0.2 * smoothstep(0.3, 0.7, texture2D(tNoise, vec2(floor(vLp.x / 1.1) * 0.13, floor(vLp.y / 0.9) * 0.17 + vLp.z * 0.01)).r); // patched areas of newer brick
        float streak = texture2D(tNoise, vec2(mUv.x * 0.9, mUv.y * 0.03)).b;
        c *= 1.0 - 0.18 * smoothstep(0.55, 0.8, streak) * smoothstep(${(TOP - 3.5).toFixed(1)}, ${TOP.toFixed(1)}, p.y);
        c *= 1.0 - 0.12 * smoothstep(0.6, 0.85, streak) * smoothstep(${(BODY - 2.5).toFixed(1)}, ${BODY.toFixed(1)}, p.y) * step(p.y, ${BODY.toFixed(1)});
        // the wet line and dark water stain at the foot, greenish where it stays damp
        float wet = 1.0 - smoothstep(0.0, 0.55 + 0.35 * nz2.g, p.y);
        c = mix(c, c * vec3(0.48, 0.5, 0.44), wet);
        c *= 1.0 - 0.18 * (1.0 - smoothstep(0.4, 2.4 + nz2.r, p.y));
        diffuseColor.rgb *= c;
        // how much sky a point sees: the vaults and the backs of the niches are dim
        mAO = 1.0;
        ${tower ? '' : `
        float inside = step(p.z, -0.03) * step(-${W.toFixed(2)} + 0.03, p.z) * step(p.y, ${(BODY - 0.05).toFixed(2)});
        float dIn = min(-p.z, p.z + ${W.toFixed(2)});
        mAO = mix(1.0, mix(0.5, 0.22, smoothstep(0.5, 6.0, dIn)), inside);
        float niche = step(p.z, -${(FRAME_D + 0.02).toFixed(2)}) * step(${(NICHE_FLOOR - 0.02).toFixed(2)}, p.y) * step(p.y, ${(TOP - 0.02).toFixed(2)});
        mAO *= mix(1.0, mix(0.85, 0.55, smoothstep(0.3, 1.8, -p.z)), niche);
        float passage = step(p.z, -${(FRAME_D + NICHE_D + 0.1).toFixed(2)}) * step(${BODY.toFixed(1)}, p.y);
        mAO *= mix(1.0, 0.45, passage);
        // the springing of each vault is darkest low down, where the light is blocked both ways
        mAO *= mix(1.0, 0.75 + 0.25 * smoothstep(0.0, 3.0, p.y), inside);
        // night: floodlights inside the vaults and niches
        mGlow = inside * (0.25 + 0.85 * smoothstep(0.3, 6.0, p.y)) * (0.7 + 0.3 * smoothstep(0.0, 3.0, dIn)) * 1.25
              + niche * (1.0 - passage) * (0.55 + 0.45 * smoothstep(${NICHE_FLOOR.toFixed(2)}, ${(NICHE_APEX - 0.5).toFixed(2)}, p.y)) * 1.15
              + passage * 0.35
              + step(-0.03, p.z) * 0.11 * (1.0 - 0.7 * smoothstep(0.0, 11.0, p.y));`}
        ${tower ? 'mGlow = 0.16 * (1.0 - 0.6 * smoothstep(0.0, 12.0, p.y));' : ''}
      }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(mAlb.a * (1.0 - 0.35 * (1.0 - smoothstep(0.0, 0.5, vLp.y))), 0.3, 1.0);')
      .replace('#include <normal_fragment_maps>', `{
        vec3 tn = mNrm * 2.0 - 1.0; tn.xy *= 1.1;
        mat3 toView = mat3(viewMatrix) * uBridgeRot;
        vec3 T = normalize(toView * mT), Bv = normalize(toView * mB);
        T = normalize(T - normal * dot(T, normal)); Bv = normalize(Bv - normal * dot(Bv, normal));
        normal = normalize(T * tn.x + Bv * tn.y + normal * tn.z);
      }`)
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectDiffuse *= mAO; reflectedLight.indirectSpecular *= mAO;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * uLampCol * mGlow * uLamp;');
  };
  m.customProgramCacheKey = () => (tower ? 'sosp-tower' : 'sosp-brick');
  return m;
}

export function bridgeRotation(group) { group.updateMatrixWorld(); return new Matrix3().setFromMatrix4(group.matrixWorld); }

// The barred windows in the faces of the wide north piers: a recess with a white-painted wooden lattice over the dark
// room behind (as in the photos), a stone sill below.
export function grilleWindows(list, U) {
  const S = 128, c = document.createElement('canvas'); c.width = S; c.height = S * 2; const g = c.getContext('2d');
  g.fillStyle = '#1b1712'; g.fillRect(0, 0, S, S * 2);
  g.strokeStyle = '#d9d4c6'; g.lineWidth = 7; g.strokeRect(4, 4, S - 8, S * 2 - 8);
  g.lineWidth = 3.5; for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(i * S / 4, 0); g.lineTo(i * S / 4, S * 2); g.stroke(); }
  for (let j = 1; j < 8; j++) { g.beginPath(); g.moveTo(0, j * S / 4); g.lineTo(S, j * S / 4); g.stroke(); }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4;
  const geos = [];
  for (const w of list) {
    const p = new PlaneGeometry(w.w, w.h); p.translate(w.x, w.y + w.h / 2, 0.012); geos.push(p);
  }
  const recess = [];
  for (const w of list) { // the reveal: four thin boxes lining the recess
    // a brick frame standing a little proud of the face, so the window reads as set into the pier
    recess.push(box(w.x - w.w / 2 - 0.18, w.x + w.w / 2 + 0.18, w.y + w.h, w.y + w.h + 0.2, 0.0, 0.1));
    recess.push(box(w.x - w.w / 2 - 0.18, w.x - w.w / 2, w.y, w.y + w.h, 0.0, 0.1));
    recess.push(box(w.x + w.w / 2, w.x + w.w / 2 + 0.18, w.y, w.y + w.h, 0.0, 0.1));
    recess.push(box(w.x - w.w / 2 - 0.12, w.x + w.w / 2 + 0.12, w.y - 0.14, w.y, 0.0, 0.1));
  }
  const m = new MeshStandardMaterial({ map: t, roughness: 0.8, metalness: 0 });
  m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, { uLamp: U.uLamp }); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uLamp;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.6, 0.3) * uLamp * 0.6;'); };
  return { glass: new Mesh(mergeGeometries(geos), m), reveal: mergeGeometries(recess.map((g) => g.toNonIndexed())) };
}

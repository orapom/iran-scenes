// Part 1b: the Great Stairway (the double reversed stair in its niche of the terrace front), true to the report's
// figures: two lower flights of 63 steps diverge from the bottom landing to the landings at the ends of the niche,
// two upper flights of 48 steps come back to the top landing; 6.90 m wide, risers 0.1055 m, treads 0.38 m. Every
// step is modelled with its worn, rounded nosing (most worn in the walking line); the lower flights run along the
// outer band under their parapet with its restored stepped merlons, the upper flights in the inner band, their
// parapet over the drop mostly broken down. Today: timber covers on the treads, a timber deck on the bottom landing,
// steel posts and a rope up each flight, a steel rail along the top of the niche, merlon fragments by the wall.
// Near: every step; far (LOD): each flight as one ramp. Terrace frame, returned in the site frame.
import { Mesh, InstancedMesh, LOD, Group, Object3D, BoxGeometry, CanvasTexture, SRGBColorSpace, RepeatWrapping, CylinderGeometry, Vector3 } from 'three';
import { parapetRun } from './complete-parapet.js';
import { GB, merlon, withTop } from './geo.js';
import { ST, terraceGroup } from './frame.js';
import { litMaterial } from './stone.js';
import { rng } from '../../tex.js';

const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const { rise: RI, tread: TR, width: W } = ST;
// the nosing line of the lower and upper flights at |tz| (terrace frame)
export const yLow = (az) => az <= ST.zBot ? ST.yBottom : az >= ST.zLand ? ST.yMid : ST.yBottom + RI * Math.min(63, 1 + (az - ST.zBot) / TR);
export const yUp = (az) => az >= ST.zLand ? ST.yMid : az <= ST.zTop ? 0 : ST.yMid + RI * Math.min(48, 1 + (ST.zLand - az) / TR);

const FLIGHTS = [
  { id: 0, x0: ST.xLow0, z0: -ST.zBot, dz: -1, y0: ST.yBottom, n: ST.nLow, low: true },
  { id: 1, x0: ST.xLow0, z0: ST.zBot, dz: 1, y0: ST.yBottom, n: ST.nLow, low: true },
  { id: 2, x0: ST.xPar1, z0: -ST.zLand, dz: 1, y0: ST.yMid, n: ST.nUp, low: false },
  { id: 3, x0: ST.xPar1, z0: ST.zLand, dz: -1, y0: ST.yMid, n: ST.nUp, low: false },
];

function woodTex() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 128; const g = c.getContext('2d'), r = rng(7);
  for (let p = 0; p < 3; p++) { // three planks along the step, each its own tone, grain along it, a dark gap between
    const y0 = p * 128 / 3, tone = 0.82 + r() * 0.3;
    g.fillStyle = `rgb(${Math.round(138 * tone)},${Math.round(120 * tone)},${Math.round(100 * tone)})`; g.fillRect(0, y0, 1024, 128 / 3);
    for (let k = 0; k < 90; k++) { const y = y0 + 2 + r() * (128 / 3 - 4); g.strokeStyle = `rgba(${r() < 0.5 ? '40,25,12' : '170,130,90'},${0.08 + r() * 0.14})`; g.lineWidth = 0.6 + r() * 1.4; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= 1024; x += 64) g.lineTo(x, y + (r() - 0.5) * 2.5); g.stroke(); }
    for (let k = 0; k < 6; k++) { const x = r() * 1024, y = y0 + r() * 30; g.fillStyle = 'rgba(30,18,8,0.35)'; g.beginPath(); g.ellipse(x, y + 6, 5 + r() * 6, 2.5, 0, 0, 7); g.fill(); } // knots
    g.fillStyle = 'rgba(12,9,6,0.92)'; g.fillRect(0, y0, 1024, 7);   // the open gap between slats (the stone below in shadow)
    for (let x = 30 + r() * 60; x < 1024; x += 140 + r() * 120) { g.fillStyle = 'rgba(60,60,60,0.9)'; g.fillRect(x, y0 + 18, 3, 3); } // screws
  }
  // scuffed pale in the middle where people walk
  const gr = g.createLinearGradient(0, 0, 1024, 0); gr.addColorStop(0, 'rgba(255,240,220,0)'); gr.addColorStop(0.5, 'rgba(255,240,220,0.13)'); gr.addColorStop(1, 'rgba(255,240,220,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 1024, 128);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t;
}

export function greatStairway(M, complete = false) {
  const site = terraceGroup('great-stairway'), R = rng(1953);
  const shadowy = (o) => { o.castShadow = true; o.receiveShadow = true; return o; };

  // ------------------------------------------------------------------ the steps (near) and the ramps (far)
  const near = new Group(), far = new Group();
  {
    const gb = new GB([['aStep', 2]]), gf = new GB([['aStep', 2]]), COLS = complete ? 1 : 14;
    for (const F of FLIGHTS) {
      const zs = (s, zr) => zr + F.dz * s;
      for (let k = 0; k < F.n; k++) {
        const zr = F.z0 + F.dz * k * TR, yl = F.y0 + k * RI, yh = yl + RI, last = k === F.n - 1, sid = F.id * 100 + k;
        const tl = last ? 0.08 : TR, stepWear = 0.75 + 0.5 * R();
        const prof = []; // per column: [s, y, ns, ny] points
        for (let i = 0; i <= COLS; i++) {
          if (complete) {
            prof.push({ a: i * W, P: [[0, yl, -1, 0], [0, yh, -1, 0], [0, yh, 0, 1], [tl, yh, 0, 1]] });
            continue;
          }
          const a = i / COLS * W, wear = Math.min(1, (0.25 + 0.75 * sstep(0.3, 2.0, a) * sstep(0.3, 2.0, W - a)) * stepWear);
          const ch = R() < 0.12 ? 0.02 + R() * 0.05 : 0, r = Math.min(RI * 0.8, 0.018 + 0.045 * wear + ch), dip = 0.012 * wear + ch * 0.15, P = [];   // a broken bit of the nosing here and there
          P.push([0, yl, -1, 0], [0, yh - r - dip * 0.6, -1, 0]);
          for (let q = 1; q <= 4; q++) { const th = q / 4 * Math.PI / 2; P.push([r - r * Math.cos(th), yh - r - dip * 0.6 + r * Math.sin(th), -Math.cos(th), Math.sin(th)]); }
          if (!last) P.push([TR * 0.45, yh - dip, 0, 1]);
          P.push([tl, yh, 0, 1]);
          prof.push({ a, P });
        }
        for (let i = 0; i < COLS; i++) {
          const A = prof[i], B = prof[i + 1];
          for (let j = 0; j < A.P.length - 1; j++) {
            if (complete && j === 1) continue; // two normals at a sharp arris
            const p = (C, jj) => [F.x0 + C.a, C.P[jj][1], zs(C.P[jj][0], zr)], n = (C, jj) => [0, C.P[jj][3], F.dz * C.P[jj][2]], e = (C) => ({ aStep: [sid, C.a] });
            gb.quadAuto(p(A, j), p(B, j), p(B, j + 1), p(A, j + 1), n(A, j), n(B, j), n(B, j + 1), n(A, j + 1), e(A), e(B), e(B), e(A));
          }
        }
      }
      // far: the flight as one ramp along its nosing line
      const zA = F.z0, zB = F.z0 + F.dz * (F.n - 1) * TR, yA = F.y0, yB = F.y0 + F.n * RI, e = { aStep: [F.id * 100 + 50, 0] };
      gf.quad([F.x0, yA, zA], [F.x0 + W, yA, zA], [F.x0 + W, yB, zB], [F.x0, yB, zB], null, e, e, e, e);
      if (gf.nor[gf.nor.length - 2] < 0) { /* ramp faces up by construction */ }
    }
    const steps = new Mesh(gb.build(), M.step); near.add(shadowy(steps));
    const ramps = new Mesh(gf.build(), M.step); far.add(ramps);
    // make sure the ramps face up
    const nr = ramps.geometry.attributes.normal, pr = ramps.geometry.attributes.position;
    for (let i = 0; i < nr.count; i += 6) if (nr.getY(i) < 0) { for (let j = 0; j < 6; j++) nr.setXYZ(i + j, -nr.getX(i + j), -nr.getY(i + j), -nr.getZ(i + j)); const ix = [i + 1, i + 2]; const a = [pr.getX(ix[0]), pr.getY(ix[0]), pr.getZ(ix[0])]; pr.setXYZ(ix[0], pr.getX(ix[1]), pr.getY(ix[1]), pr.getZ(ix[1])); pr.setXYZ(ix[1], ...a); const b = [pr.getX(i + 4), pr.getY(i + 4), pr.getZ(i + 4)]; pr.setXYZ(i + 4, pr.getX(i + 5), pr.getY(i + 5), pr.getZ(i + 5)); pr.setXYZ(i + 5, ...b); }
  }

  // ------------------------------------------------------------------ the masonry: walls, parapets, landings
  const gw = new GB(), gt = new GB(), gm = new GB(); // wall faces, top faces, merlons
  const crown = (x, y, a, b) => {
    const n = Math.max(1, Math.round((b - a) / 0.95));
    for (let i = 0; i < n; i++) merlon(gm, x + ST.parT / 2, y, a + (i + 0.5) * (b - a) / n, 0.68, 0.98, 0.36);
  };
  const PAR = complete ? 0.95 : 1.9; // length of a parapet block (two merlons each where they stand; as built one, on a level of its own, narrower than its block and set back from both faces, so that each stands clear of the next)
  for (const sg of [-1, 1]) {
    // outer face of the stair (flush with the terrace front) and the lower flights' parapet, block by block
    const units = [];
    for (let z = ST.zBot; z < ST.zEnd - (complete ? 0.4 : 1e-6); z += PAR) units.push([z, complete && z + PAR + 0.4 > ST.zEnd ? ST.zEnd : Math.min(ST.zEnd, z + PAR)]);
    let prevTop = null;
    units.forEach(([a, b], i) => {
      // the outer parapet: restored with whole blocks and merlons at its foot (the first dozen blocks); above that its
      // top is the broken stepped line the photos from the plaza show, a block here and there worn lower
      const mid = (a + b) / 2, base = mid >= ST.zLand ? ST.yMid : yLow(Math.min(mid + PAR / 2, ST.zLand));
      // the parapet body stands only ~0.3 m over the nosings at each block's lower end where its merlons are restored (cm-dblstair: the steps
      // show between the merlons; from the plaza, lv-1, the step edges read as fine light lines over it), its
      // unrestored upper reaches a broken stepped line 0.5-0.9 m high
      const top = complete ? yLow(b) + 0.3 : i < 10 ? yLow(Math.min(a + 0.2, ST.zLand)) + 0.3 : base + 0.5 + 0.4 * R();   // a level top per block: the upper steps of each block rise over it
      const za = sg * a, zb = sg * b, lo = Math.min(za, zb), hi = Math.max(za, zb);
      gw.stripX(ST.xOut, -1, [lo, hi], [-20, -20], [top, top]);                                   // outer face
      gw.stripX(ST.xLow0, 1, [lo, hi], [yLow(a) - 0.3, yLow(Math.min(b, ST.zLand)) - 0.3], [top, top]); // face toward the steps
      gt.box(ST.xOut, ST.xLow0, top - 0.01, top, lo, hi, 'px nx ny pz nz');                        // its top
      // the step up between blocks, facing back down the flight
      const below = i === 0 ? ST.yBottom : prevTop;
      if (below < top) gw.stripZ(sg * a, -sg, [ST.xOut, ST.xLow0], [below, below], [top, top]);
      prevTop = top;
      // its merlon (restored along the lower flights; a few lost, a few broken)
      const q = R();
      if (complete) crown(ST.xOut, top, lo, hi);
      else if (i < 10) for (const f of [0.25, 0.75]) { const q2 = R(); if (q2 > 0.08) merlon(gm, (ST.xOut + ST.xLow0) / 2, top, sg * (a + (b - a) * f), 0.82, 1.05, 0.52, q2 < 0.16 ? 2 : 4); }
      else if (i >= 10 && q < 0.08) merlon(gm, (ST.xOut + ST.xLow0) / 2, top, sg * mid, 0.62, 0.86, 0.44, 1 + Math.floor(R() * 2));   // a lone stump
    });
    // the bottom landing's open front: the outer face below the landing
    // the inner wall between the bands (its west face looks onto the lower flights and the bottom landing), with the
    // upper flights' parapet on top (stepped courses, merlons restored on about half)
    const zs = [], yb = [], yt = [];
    for (let z = 0; z <= ST.zTop + 1e-6; z += 1.0) { zs.push(z); yb.push(ST.yBottom - 0.2); yt.push(0); }
    zs.push(ST.zTop); yb.push(yLow(ST.zTop) - 0.2); yt.push(0);
    const ord = zs.map((z, i) => [sg * z, yb[i], yt[i]]).sort((p, q) => p[0] - q[0]);
    gw.stripX(ST.xLow1, -1, ord.map((p) => p[0]), ord.map((p) => p[1]), ord.map((p) => p[2]));
    let pTop = 0;
    for (let z = ST.zTop; z < ST.zLand - 1e-6; z += PAR) {
      const a = z, b = Math.min(ST.zLand, z + PAR), mid = (a + b) / 2, base = yUp(Math.max(ST.zTop, mid - PAR / 2));
      const q0 = R(), top = complete ? yUp(a) + 0.3 : base + (q0 < 0.22 ? 0.9 - 0.2 * R() : 0.18 + 0.3 * R());              // mostly broken down to a low stump (a block in five still whole): from the plaza the upper flight's step edges show over it as fine light lines (lv-1)
      const lo = Math.min(sg * a, sg * b), hi = Math.max(sg * a, sg * b);
      gw.stripX(ST.xLow1, -1, [lo, hi], [yLow(a) - 0.2, yLow(b) - 0.2], [top, top]);              // west face, down to the lower flight
      gw.stripX(ST.xPar1, 1, [lo, hi], [yUp(a) - 0.2, yUp(b) - 0.2], [top, top]);                 // east face, onto the upper flight
      gt.box(ST.xLow1, ST.xPar1, top - 0.01, top, lo, hi, 'px nx ny pz nz');
      const prev = a === ST.zTop ? 0 : pTop;
      if (prev < top) gw.stripZ(sg * a, -sg, [ST.xLow1, ST.xPar1], [prev, prev], [top, top]);
      else if (prev > top) gw.stripZ(sg * a, sg, [ST.xLow1, ST.xPar1], [top, top], [prev, prev]);
      if (complete) crown(ST.xLow1, top, lo, hi);
      else { const q = R(); if (q < 0.22) merlon(gm, (ST.xLow1 + ST.xPar1) / 2, top, sg * mid, 0.62, 0.86, 0.44, q < 0.08 ? 2 : 4); }   // a few merlons left or restored
      pTop = top;
    }
    gw.stripZ(sg * ST.zLand, sg, [ST.xLow1, ST.xPar1], [ST.yMid - 0.1, ST.yMid - 0.1], [pTop, pTop]); // its end on the landing
    // the niche's back wall behind the upper flight and the landing, up to the terrace
    const bz = [], bb = [], bt = [];
    for (let z = ST.zTop; z <= ST.zEnd + 1e-6; z += 0.95) { const zz = Math.min(z, ST.zEnd); bz.push(zz); bb.push(yUp(zz) - 0.2); bt.push(0); }
    if (bz[bz.length - 1] < ST.zEnd) { bz.push(ST.zEnd); bb.push(ST.yMid - 0.2); bt.push(0); }
    const bo = bz.map((z, i) => [sg * z, bb[i], bt[i]]).sort((p, q) => p[0] - q[0]);
    gw.stripX(ST.xUp1, -1, bo.map((p) => p[0]), bo.map((p) => p[1]), bo.map((p) => p[2]));
    // the niche's end wall above the landing
    gw.stripZ(sg * ST.zEnd, -sg, [ST.xOut, ST.xUp1], [ST.yMid - 0.2, ST.yMid - 0.2], [0, 0]);
    // the landing
    gt.box(ST.xLow0, ST.xUp1, ST.yMid - 0.01, ST.yMid, Math.min(sg * ST.zEnd, sg * (ST.zLand + 0.08)), Math.max(sg * ST.zEnd, sg * (ST.zLand + 0.08)), 'px nx ny pz nz');
    gt.box(ST.xLow1, ST.xUp1, ST.yMid - 0.01, ST.yMid, Math.min(sg * ST.zLand, sg * (ST.zLand + 0.08)), Math.max(sg * ST.zLand, sg * (ST.zLand + 0.08)), 'px nx ny pz nz');
  }
  gw.stripX(ST.xOut, -1, [-ST.zBot, ST.zBot], [-20, -20], [ST.yBottom, ST.yBottom]);              // the bottom landing's front, one step above the plain
  gt.box(ST.xOut, ST.xLow1, ST.yBottom - 0.01, ST.yBottom, -ST.zBot, ST.zBot, 'px nx ny pz nz');  // the bottom landing
  gt.box(ST.xLow1, ST.xUp1, -0.01, 0, -ST.zTop + 0.08, ST.zTop - 0.08, 'px nx ny pz nz');          // the top landing
  if (complete) {
    const level = () => ST.yTop;
    parapetRun(gm, [0, -ST.zTop], [0, ST.zTop], level);
    for (const s of [-1, 1]) {
      const end = [[ST.xOut, s * ST.zEnd], [ST.xUp1, s * ST.zEnd]];
      const back = [[ST.xUp1, s * ST.zTop], [ST.xUp1, s * ST.zEnd]];
      if (s > 0) end.reverse(); else back.reverse();
      parapetRun(gm, ...end, level);
      parapetRun(gm, ...back, level);
    }
  }
  // the top of the inner wall at each end of the top landing, under the steps' first nosing
  const wall = shadowy(new Mesh(withTop(gw.build()), M.wall)), tops = shadowy(new Mesh(gt.build(), M.top)), mer = shadowy(new Mesh(gm.build(), M.wall));
  site.add(wall, tops); near.add(mer);

  if (complete) {
    site.add(near);
    return site;
  }

  // ------------------------------------------------------------------ the restored merlon row on the plaza at the stair's foot
  // (a low plinth with a dozen whole merlons, set out in front of the bottom landing; plaza photos show it)
  { const g = new GB(), x = ST.xOut - 2.2, z0 = -5.4, n = 12, y0 = ST.yPlain;
    g.box(x - 0.3, x + 0.3, y0 - 0.05, y0 + 0.32, z0 - 0.4, -z0 + 0.4, 'ny');
    for (let k = 0; k < n; k++) merlon(g, x, y0 + 0.32, z0 + k * (-2 * z0) / (n - 1), 0.7, 0.98, 0.46, R() < 0.12 ? 3 : 4);
    near.add(shadowy(new Mesh(g.build(), M.wall))); }
  // ------------------------------------------------------------------ the merlon fragments by the wall on the bottom landing
  { const g = new GB(); for (const z of [-5.2, -3.9, -2.4, 2.1, 3.6, 5.0]) merlon(g, -0.55, ST.yBottom, z + (R() - 0.5) * 0.3, 0.62, 0.86, 0.44, 2 + Math.floor(R() * 3)); near.add(shadowy(new Mesh(g.build(), M.wall))); }

  // ------------------------------------------------------------------ today's timber covers, deck, posts and rope, rail
  {
    const wt = woodTex(), mw = litMaterial({ map: wt, roughness: 0.85, metalness: 0 });
    const covers = [];
    for (const F of FLIGHTS) if (F.low) for (let k = 0; k < F.n - 1; k++) {   // timber on the lower flights only (the upper flights are bare stone in the photos)
      const zr = F.z0 + F.dz * k * TR, yh = F.y0 + (k + 1) * RI;
      covers.push([F.x0 + W / 2, yh + 0.016, zr + F.dz * (TR / 2 - 0.005)]);
    }
    const im = new InstancedMesh(new BoxGeometry(W - 0.9, 0.032, TR - 0.01), mw, covers.length), o = new Object3D();
    covers.forEach((p, i) => { o.position.set(...p); o.rotation.set(0, (R() - 0.5) * 0.004, 0); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
    near.add(shadowy(im));
    const dt = wt.clone(); dt.needsUpdate = true; dt.wrapS = dt.wrapT = RepeatWrapping; dt.repeat.set(1, 36); dt.rotation = Math.PI / 2;
    const deck = new Mesh(new BoxGeometry(W - 0.4, 0.05, 2 * ST.zBot - 0.5), litMaterial({ map: dt, roughness: 0.85 }));
    deck.position.set((ST.xOut + ST.xLow1) / 2 + 0.25, ST.yBottom + 0.025, 0); near.add(shadowy(deck));
    // steel: rope posts up the flights, the rail along the top of the niche
    const gs = new GB(), post = (x, y, z, h = 0.95) => gs.box(x - 0.025, x + 0.025, y, y + h, z - 0.025, z + 0.025, 'ny');
    const bar = (a, b, t = 0.022) => { // a thin bar between two points (square section)
      const d = new Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length(), m = new BoxGeometry(t, t, L), o2 = new Object3D();
      o2.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); o2.lookAt(o2.position.clone().add(d)); o2.updateMatrix(); m.applyMatrix4(o2.matrix);
      const p = m.attributes.position, n = m.attributes.normal, ix = m.index.array; for (let i = 0; i < ix.length; i += 3) gs.quadN([p.getX(ix[i]), p.getY(ix[i]), p.getZ(ix[i])], [p.getX(ix[i + 1]), p.getY(ix[i + 1]), p.getZ(ix[i + 1])], [p.getX(ix[i + 2]), p.getY(ix[i + 2]), p.getZ(ix[i + 2])], [p.getX(ix[i + 2]), p.getY(ix[i + 2]), p.getZ(ix[i + 2])], [n.getX(ix[i]), n.getY(ix[i]), n.getZ(ix[i])], [n.getX(ix[i + 1]), n.getY(ix[i + 1]), n.getZ(ix[i + 1])], [n.getX(ix[i + 2]), n.getY(ix[i + 2]), n.getZ(ix[i + 2])], [n.getX(ix[i + 2]), n.getY(ix[i + 2]), n.getZ(ix[i + 2])]);
    };
    for (const F of FLIGHTS) {
      const x = F.low ? F.x0 + 2.3 : F.x0 + 2.3, tops2 = [];
      for (let k = 2; k < F.n - 1; k += 9) { const zr = F.z0 + F.dz * (k * TR + TR / 2), y = F.y0 + (k + 1) * RI + 0.032; post(x, y, zr); tops2.push([x, y + 0.92, zr]); }
      for (let i = 0; i < tops2.length - 1; i++) { const a = tops2[i], b = tops2[i + 1], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.12, (a[2] + b[2]) / 2]; bar(a, m, 0.016); bar(m, b, 0.016); }
    }
    const rail = (pts) => { // posts every ~2 m and two rails
      for (let i = 0; i < pts.length - 1; i++) {
        const [a, b] = [pts[i], pts[i + 1]], L = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.max(1, Math.round(L / 2));
        for (let k = 0; k <= n; k++) { const t = k / n, x = a[0] + (b[0] - a[0]) * t, z = a[2] + (b[2] - a[2]) * t, y = a[1] + (b[1] - a[1]) * t; if (k < n || i === pts.length - 2) post(x, y, z, 1.0); }
        bar([a[0], a[1] + 1.0, a[2]], [b[0], b[1] + 1.0, b[2]], 0.04); bar([a[0], a[1] + 0.5, a[2]], [b[0], b[1] + 0.5, b[2]], 0.03);
      }
    };
    rail([[0.15, 0, -ST.zTop + 0.2], [0.15, 0, ST.zTop - 0.2]]);
    for (const sg of [-1, 1]) rail([[ST.xUp1 + 0.25, 0, sg * (ST.zTop + 0.3)], [ST.xUp1 + 0.25, 0, sg * (ST.zEnd + 0.25)], [ST.xOut, 0, sg * (ST.zEnd + 0.25)]]);
    const steel = litMaterial({ color: 0x3b3d3e, roughness: 0.45, metalness: 0.6 });
    site.add(shadowy(new Mesh(gs.build(), steel)));
  }

  // ------------------------------------------------------------------ the pivot sockets on the top landing (three pairs)
  {
    const g = new GB(), disc = (x, z, r) => { const N = 12; for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, b = (i + 1) / N * Math.PI * 2; g.quadN([x, 0.004, z], [x, 0.004, z], [x + Math.cos(b) * r, 0.004, z + Math.sin(b) * r], [x + Math.cos(a) * r, 0.004, z + Math.sin(a) * r], [0, 1, 0], [0, 1, 0], [0, 1, 0], [0, 1, 0]); } };
    for (const [x, z] of [[1.6, -11.4], [1.6, 11.4], [5.9, -11.4], [5.9, 11.4], [7.1, -3.2], [7.1, 3.2]]) disc(x, z, 0.14);
    const m = new Mesh(g.build(), litMaterial({ color: 0x2a2621, roughness: 1 })); m.receiveShadow = true; site.add(m);
  }

  const lod = new LOD(); lod.addLevel(near, 0); lod.addLevel(far, 320); site.add(lod);
  site.userData.lod = lod;
  return site;
}

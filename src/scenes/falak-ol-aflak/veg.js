// The plants of the castle hill and the park below, all built from textured cards merged into one mesh (one draw),
// plus their trunks and stems (a second mesh):
//  - ivy: leaf mats lying on the slope below the ramp wall and hanging over its face in curtains;
//  - creeping junipers: low spreading mounds of feathery sprays, the dark blue-green of the real slope;
//  - shrubs on a few visible stems, some in flower (the red, orange, yellow and lilac beds under the walls);
//  - tufts of green and dry grass;
//  - Eldar pines (a trunk with whorls of needle plates), cypresses (dense sprays round the axis) and broadleaf trees
//    (limbs with lumpy sub-crowns, gaps showing the sky).
// Each card has a lighting normal of its own (the mound's or the crown's, not the card's), so crowns shade as volumes.
// The cards sway in the wind (more at the tips). Night lamp light comes in as a baked per-vertex attribute (aLamp).
import {
  CanvasTexture, SRGBColorSpace, DoubleSide, BufferGeometry, Float32BufferAttribute, Uint32BufferAttribute,
  MeshStandardMaterial, LinearMipmapLinearFilter, Vector3, ClampToEdgeWrapping,
} from 'three';
import { rng } from '../../tex.js';

// atlas: 4 x 2 cells of 256 px. 0 ivy, 1 juniper spray, 2 green grass tuft, 3 broadleaf clump, 4 pine branch,
// 5 cypress spray, 6 flowering clump, 7 dry grass
export const CELLS = { ivy: 0, juniper: 1, grass: 2, leaf: 3, pine: 4, cypress: 5, flower: 6, dry: 7 };
const CS = 256;

function atlas() {
  const W = CS * 4, H = CS * 2, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d'), r = rng(1201), R = (a, b) => a + r() * (b - a);
  g.clearRect(0, 0, W, H);
  const at = (k) => [(k % 4) * CS, Math.floor(k / 4) * CS];
  const rgb = (a, k = 1) => `rgb(${Math.round(a[0] * k)},${Math.round(a[1] * k)},${Math.round(a[2] * k)})`;
  const clip = (k) => { const [x, y] = at(k); g.save(); g.beginPath(); g.rect(x + 2, y + 2, CS - 4, CS - 4); g.clip(); return [x, y]; };

  { // ivy: overlapping lobed leaves on wiry stems, dark glossy green with paler veins; dense in the middle
    const [x, y] = clip(CELLS.ivy);
    g.strokeStyle = 'rgb(60,52,34)'; g.lineWidth = 1.5;
    for (let k = 0; k < 14; k++) { g.beginPath(); g.moveTo(x + R(10, 246), y + R(10, 246)); g.bezierCurveTo(x + R(0, 256), y + R(0, 256), x + R(0, 256), y + R(0, 256), x + R(10, 246), y + R(10, 246)); g.stroke(); }
    for (let k = 0; k < 230; k++) {
      const a = r() * 6.28, d = Math.pow(r(), 0.6) * 118, cx = x + 128 + Math.cos(a) * d, cy = y + 128 + Math.sin(a) * d, s = R(9, 17);
      const L = R(0.55, 1.15), col = r() < 0.15 ? [70, 92, 40] : [38, 66, 30];
      g.save(); g.translate(cx, cy); g.rotate(r() * 6.28);
      g.fillStyle = rgb(col, L);
      g.beginPath();   // a three-lobed ivy leaf
      g.moveTo(0, s); g.quadraticCurveTo(-s * 1.1, s * 0.4, -s * 0.9, -s * 0.2); g.quadraticCurveTo(-s * 0.5, -s * 0.2, -s * 0.35, -s * 0.55);
      g.quadraticCurveTo(0, -s * 1.25, s * 0.35, -s * 0.55); g.quadraticCurveTo(s * 0.5, -s * 0.2, s * 0.9, -s * 0.2); g.quadraticCurveTo(s * 1.1, s * 0.4, 0, s);
      g.fill();
      g.strokeStyle = `rgba(190,200,150,${0.25 * L})`; g.lineWidth = 0.8; g.beginPath(); g.moveTo(0, s * 0.8); g.lineTo(0, -s * 0.8); g.moveTo(0, 0); g.lineTo(-s * 0.7, -s * 0.15); g.moveTo(0, 0); g.lineTo(s * 0.7, -s * 0.15); g.stroke();
      g.fillStyle = `rgba(255,255,240,${0.12 * L})`; g.beginPath(); g.ellipse(-s * 0.2, -s * 0.25, s * 0.3, s * 0.15, -0.5, 0, 6.28); g.fill();   // the gloss
      g.restore();
    }
    g.restore();
  }
  // a feathery spray (juniper, cypress, pine): a main stem from the bottom middle, side shoots, scale leaves as short
  // strokes; base colour col, bright tips
  const spray = (k, col, opts) => {
    const [x, y] = clip(k);
    const branch = (x0, y0, ang, len, w, depth) => {
      const x1 = x0 + Math.cos(ang) * len, y1 = y0 + Math.sin(ang) * len;
      g.strokeStyle = rgb(col, 0.55); g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
      const n = Math.round(len / opts.step);
      for (let i = 0; i < n; i++) {
        const t = i / n, px = x0 + (x1 - x0) * t, py = y0 + (y1 - y0) * t;
        for (let s of [-1, 1]) {   // tufts of needles / scales either side
          const a = ang + s * R(opts.spread * 0.6, opts.spread), l = opts.needle * R(0.6, 1.1) * (1 - t * 0.5);
          g.strokeStyle = rgb(col, R(0.75, 1.35)); g.lineWidth = opts.nw;
          g.beginPath(); g.moveTo(px, py); g.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); g.stroke();
        }
        if (depth > 0 && r() < opts.fork) branch(px, py, ang + (r() < 0.5 ? -1 : 1) * R(0.5, 0.9), len * (1 - t) * R(0.45, 0.7), w * 0.6, depth - 1);
      }
    };
    for (let s = 0; s < opts.stems; s++) branch(x + 128 + R(-20, 20), y + 250, -Math.PI / 2 + R(-opts.fan, opts.fan), R(170, 235), 3, 2);
    g.restore();
  };
  spray(CELLS.juniper, [66, 98, 76], { step: 5, spread: 1.0, needle: 17, nw: 3.4, fork: 0.5, stems: 7, fan: 0.6 });
  spray(CELLS.cypress, [52, 78, 50], { step: 5, spread: 0.7, needle: 11, nw: 3.2, fork: 0.45, stems: 6, fan: 0.45 });
  { // pine branch plate: a branch from the left edge with dense needle tufts, as a pine limb seen from below
    const [x, y] = clip(CELLS.pine);
    for (let b = 0; b < 3; b++) {
      const y0 = y + 128 + R(-40, 40), y1 = y + 128 + R(-60, 60);
      g.strokeStyle = 'rgb(70,55,40)'; g.lineWidth = 4 - b; g.beginPath(); g.moveTo(x + 2, y0); g.lineTo(x + 240, y1); g.stroke();
      for (let i = 0; i < 26; i++) {
        const t = i / 26 + R(0, 0.03), px = x + 2 + 238 * t, py = y0 + (y1 - y0) * t;
        for (let n = 0; n < 22; n++) {   // a tuft of long needles
          const a = r() * 6.28, l = R(16, 34) * (1 - t * 0.3);
          g.strokeStyle = rgb([44, 70, 40], R(0.7, 1.4)); g.lineWidth = 1.6;
          g.beginPath(); g.moveTo(px, py); g.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l * 0.8); g.stroke();
        }
      }
    }
    g.restore();
  }
  // grass tufts: blades from the bottom middle, curving out
  const tuft = (k, cols, n) => {
    const [x, y] = clip(k);
    for (let i = 0; i < n; i++) {
      const x0 = x + 128 + R(-30, 30), y0 = y + 254, a = -Math.PI / 2 + R(-0.7, 0.7), l = R(110, 240), bend = R(-50, 50);
      g.strokeStyle = rgb(cols[Math.floor(r() * cols.length)], R(0.75, 1.2)); g.lineWidth = R(1.5, 3.5);
      g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x0 + Math.cos(a) * l * 0.5, y0 + Math.sin(a) * l * 0.5, x0 + Math.cos(a) * l + bend, y0 + Math.sin(a) * l); g.stroke();
    }
    g.restore();
  };
  tuft(CELLS.grass, [[92, 118, 52], [110, 130, 60], [78, 100, 45], [140, 140, 80]], 120);
  tuft(CELLS.dry, [[176, 154, 98], [160, 136, 84], [190, 172, 120], [130, 122, 70]], 120);
  // leaf clumps: pointed ovals round a few twigs; flowering ones dotted with blossoms in white (tinted by the vertex
  // colour)
  const clump = (k, base, flowers) => {
    const [x, y] = clip(k);
    g.strokeStyle = 'rgb(70,58,42)'; g.lineWidth = 2;
    for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(x + 128, y + 128); g.lineTo(x + 128 + R(-110, 110), y + 128 + R(-110, 110)); g.stroke(); }
    for (let i = 0; i < 260; i++) {
      const a = r() * 6.28, d = Math.pow(r(), 0.7) * 112, px = x + 128 + Math.cos(a) * d, py = y + 128 + Math.sin(a) * d, len = R(8, 15);
      g.save(); g.translate(px, py); g.rotate(r() * 6.28); g.fillStyle = rgb(base, R(0.6, 1.25) * (1 - 0.25 * (py - y) / 256));
      g.beginPath(); g.moveTo(-len, 0); g.quadraticCurveTo(0, -len * 0.55, len, 0); g.quadraticCurveTo(0, len * 0.55, -len, 0); g.fill(); g.restore();
    }
    if (flowers) for (let i = 0; i < 160; i++) {
      const a = r() * 6.28, d = Math.pow(r(), 0.6) * 108, px = x + 128 + Math.cos(a) * d, py = y + 128 + Math.sin(a) * d * 0.9 - 6;
      const l = R(200, 255); g.fillStyle = `rgb(${l},${l},${l})`; g.beginPath(); g.arc(px, py, R(3, 6.5), 0, 6.28); g.fill();
    }
    g.restore();
  };
  clump(CELLS.leaf, [78, 104, 50], false);
  clump(CELLS.flower, [70, 96, 48], true);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.minFilter = LinearMipmapLinearFilter; t.anisotropy = 8;
  t.wrapS = t.wrapT = ClampToEdgeWrapping; return t;
}

export function vegetation({ seed = 1301 } = {}) {
  const r = rng(seed), R = (a, b) => a + r() * (b - a);
  const P = [], N = [], UV = [], C = [], WD = [], IDX = []; let vc = 0;
  const wood = { p: [], n: [], c: [], idx: [], vc: 0 };
  const pad = 3 / (CS * 4);
  const tmpR = new Vector3(), tmpU = new Vector3();

  // one card: centre c, half-axes hr (across) and hu (up the texture), lighting normal n (or 4 normals), cell, colour,
  // wind weight at the bottom and the top, phase. anchor 'bottom' puts c at the card's bottom edge.
  function card(c, hr, hu, n, cell, col, w0, w1, ph, anchor = 'mid') {
    const cu = (cell % 4) / 4, cv = 1 - (Math.floor(cell / 4) + 1) / 2;
    const u0 = cu + pad, u1 = cu + 0.25 - pad, v0 = cv + pad * 2, v1 = cv + 0.5 - pad * 2;
    const b = anchor === 'bottom' ? [c.x, c.y, c.z] : [c.x - hu.x, c.y - hu.y, c.z - hu.z];
    const corners = [
      [b[0] - hr.x, b[1] - hr.y, b[2] - hr.z, u0, v0, w0], [b[0] + hr.x, b[1] + hr.y, b[2] + hr.z, u1, v0, w0],
      [b[0] + hr.x + 2 * hu.x, b[1] + hr.y + 2 * hu.y, b[2] + hr.z + 2 * hu.z, u1, v1, w1], [b[0] - hr.x + 2 * hu.x, b[1] - hr.y + 2 * hu.y, b[2] - hr.z + 2 * hu.z, u0, v1, w1],
    ];
    corners.forEach((q, k) => {
      P.push(q[0], q[1], q[2]); UV.push(q[3], q[4]); WD.push(q[5], ph);
      const nn = Array.isArray(n) ? n[k] : n; N.push(nn.x, nn.y, nn.z);
      const cc = Array.isArray(col[0]) ? col[k] : col; C.push(cc[0], cc[1], cc[2]);
    });
    IDX.push(vc, vc + 1, vc + 2, vc, vc + 2, vc + 3); vc += 4;
  }
  // a tapered cylinder between a and b for the wood mesh
  function stick(a, b, r0, r1, col, seg = 6) {
    const d = new Vector3().subVectors(b, a), len = d.length(); if (len < 1e-3) return; d.divideScalar(len);
    const s = Math.abs(d.y) < 0.9 ? new Vector3(0, 1, 0) : new Vector3(1, 0, 0), e1 = new Vector3().crossVectors(d, s).normalize(), e2 = new Vector3().crossVectors(d, e1);
    const base = wood.vc;
    for (let j = 0; j <= 1; j++) for (let i = 0; i <= seg; i++) {
      const th = i / seg * 6.283, cs = Math.cos(th), sn = Math.sin(th), rr = j ? r1 : r0, o = j ? b : a;
      const nx = e1.x * cs + e2.x * sn, ny = e1.y * cs + e2.y * sn, nz = e1.z * cs + e2.z * sn;
      wood.p.push(o.x + nx * rr, o.y + ny * rr, o.z + nz * rr); wood.n.push(nx, ny, nz);
      const k = j ? 1 : 0.75; wood.c.push(col[0] * k, col[1] * k, col[2] * k);
    }
    for (let i = 0; i < seg; i++) { const a0 = base + i, b0 = a0 + 1, c0 = a0 + seg + 1, d0 = c0 + 1; wood.idx.push(a0, c0, b0, b0, c0, d0); }
    wood.vc += (seg + 1) * 2;
  }
  const mulc = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
  const rndDir = (v) => { do v.set(R(-1, 1), R(-1, 1), R(-1, 1)); while (v.lengthSq() > 1 || v.lengthSq() < 0.01); return v.normalize(); };

  // ivy lying on the ground: a mat of cards following the slope (n: the ground's normal), slightly lifted
  function ivyMat(x, y, z, n, size, col, view = null) {
    const pn = view ? new Vector3().copy(n).addScaledVector(view, R(0.6, 1.1)).normalize() : n;
    const a = r() * 6.28; tmpR.set(Math.cos(a), 0, Math.sin(a)); tmpR.addScaledVector(pn, -tmpR.dot(pn)).normalize();
    tmpU.crossVectors(pn, tmpR).normalize();
    const lift = R(0.03, 0.22), c = new Vector3(x + n.x * lift, y + n.y * lift, z + n.z * lift);
    const nn = new Vector3().copy(n).add(new Vector3(R(-0.2, 0.2), 0, R(-0.2, 0.2))).normalize();
    card(c, tmpR.clone().multiplyScalar(size * 0.5), tmpU.clone().multiplyScalar(size * 0.5), nn, CELLS.ivy, mulc(col, R(0.8, 1.15)), 0.1, 0.15, r() * 6.28);
  }
  // ivy hanging on a wall face: a curtain of cards from the top down, face normal f (outward), along t
  function ivyCurtain(top, f, t, width, drop, col) {
    const n = Math.max(1, Math.round(width / 0.7));
    for (let i = 0; i < n; i++) {
      const along = (i / n - 0.5) * width, len = drop * R(0.4, 1.0) * (1 - Math.pow(Math.abs(i / n - 0.5) * 2, 2) * 0.7);
      for (let y = 0; y < len; y += R(0.45, 0.7)) {
        const c = new Vector3(top.x + t.x * (along + R(-0.2, 0.2)) + f.x * R(0.05, 0.25), top.y - y - 0.2, top.z + t.z * (along + R(-0.2, 0.2)) + f.z * R(0.05, 0.25));
        const s = R(0.5, 0.85);
        const nn = new Vector3(f.x, 0.3, f.z).normalize();
        card(c, new Vector3(t.x, 0, t.z).multiplyScalar(s * 0.5), new Vector3(f.x * 0.1, -1, f.z * 0.1).normalize().multiplyScalar(-s * 0.5), nn, CELLS.ivy, mulc(col, R(0.75, 1.1) * (1 - y / (len + 2) * 0.25)), 0.08, 0.12, r() * 6.28);
      }
    }
    // a lip of ivy spilling over the top
    for (let i = 0; i < n; i++) {
      const c = new Vector3(top.x + t.x * ((i / n - 0.5) * width) - f.x * R(0, 0.4), top.y + R(0, 0.25), top.z + t.z * ((i / n - 0.5) * width) - f.z * R(0, 0.4));
      card(c, new Vector3(t.x, 0, t.z).multiplyScalar(0.4), new Vector3(f.x, 0.6, f.z).normalize().multiplyScalar(0.35), new Vector3(f.x * 0.5, 0.85, f.z * 0.5).normalize(), CELLS.ivy, mulc(col, R(0.85, 1.15)), 0.1, 0.2, r() * 6.28);
    }
  }
  // a creeping juniper: sprays laid out radially from a root, rising a little, tips down the slope longer
  function juniper(x, y, z, n, rad, hgt, col) {
    const ns = Math.round(12 + rad * 9), ph = r() * 6.28, centre = new Vector3(x, y + hgt * 0.3, z);
    for (let i = 0; i < ns; i++) {
      const a = i / ns * 6.28 + R(-0.3, 0.3), dl = R(0.3, 1.0), L = rad * R(0.55, 1.0);
      const out = new Vector3(Math.cos(a), 0, Math.sin(a));
      const downhill = Math.max(0, out.x * n.x + out.z * n.z) * 0.6;   // sprays reaching down the slope are longer
      const len = L * (1 + downhill), up = new Vector3().copy(out).multiplyScalar(len * 0.5).setY(hgt * R(0.15, 0.6) + (out.x * n.x + out.z * n.z) * -len * 0.25);
      const base = new Vector3(x + out.x * dl * 0.3, y - 0.05, z + out.z * dl * 0.3);
      const side = new Vector3(-out.z, R(-0.6, 0.6), out.x).normalize().multiplyScalar(len * R(0.38, 0.55));
      const tip = new Vector3().copy(base).add(up).add(up);
      const nb = new Vector3().subVectors(base, centre).normalize().add(new Vector3(0, 0.6, 0)).normalize();
      const nt = new Vector3().subVectors(tip, centre).normalize().add(new Vector3(0, 0.7, 0)).normalize();
      const k0 = R(0.55, 0.7), k1 = R(0.95, 1.25);
      card(base, side, up, [nb, nb, nt, nt], CELLS.juniper, [mulc(col, k0), mulc(col, k0), mulc(col, k1), mulc(col, k1)], 0.0, 0.5, ph, 'bottom');
    }
    // a few sprays on top, flatter
    for (let i = 0; i < Math.round(rad * 3); i++) {
      const a = r() * 6.28, out = new Vector3(Math.cos(a), 0, Math.sin(a)), len = rad * R(0.4, 0.7);
      const base = new Vector3(x + R(-0.3, 0.3) * rad, y + hgt * R(0.4, 0.8), z + R(-0.3, 0.3) * rad);
      card(base, new Vector3(-out.z, 0, out.x).multiplyScalar(len * 0.35), new Vector3(out.x * len * 0.5, len * 0.12, out.z * len * 0.5), new Vector3(out.x * 0.4, 0.9, out.z * 0.4).normalize(), CELLS.juniper, mulc(col, R(1.0, 1.3)), 0.2, 0.6, ph, 'bottom');
    }
  }
  // a shrub on a few visible stems; crown of clumps (leaf or flowering), lit as a volume
  function shrub(x, y, z, h, col, flowering, lightDir) {
    const stems = 2 + Math.floor(r() * 4), cw = h * R(0.4, 0.6), cy = y + h * 0.62, centre = new Vector3(x, cy, z), ph = r() * 6.28;
    const bark = [0.2, 0.16, 0.12];
    const tips = [];
    for (let i = 0; i < stems; i++) {
      const a = r() * 6.28, o = R(0.2, 0.75) * cw;
      const tip = new Vector3(x + Math.cos(a) * o, y + h * R(0.55, 0.9), z + Math.sin(a) * o); tips.push(tip);
      stick(new Vector3(x + R(-0.1, 0.1), y - 0.2, z + R(-0.1, 0.1)), tip, Math.max(0.025, h * 0.02), 0.012, bark, 4);
    }
    const nC = Math.round(5 + h * 3.5), v = new Vector3();
    for (let i = 0; i < nC; i++) {
      const t = tips[i % tips.length];
      rndDir(v); const sh = Math.pow(R(0.3, 1), 0.5);
      const p = new Vector3(t.x + v.x * cw * 0.55 * sh, Math.max(y + h * 0.25, t.y + v.y * h * 0.3 * sh), t.z + v.z * cw * 0.55 * sh);
      const nn = new Vector3().subVectors(p, centre).normalize().add(new Vector3(0, 0.4, 0)).normalize();
      const lit = Math.max(0, nn.dot(lightDir)), k = (0.62 + 0.38 * sh) * (0.82 + 0.3 * lit) * R(0.85, 1.12) * (0.75 + 0.25 * (p.y - y) / h);
      const s = h * R(0.42, 0.62), a = r() * 3.14;
      for (const da of [0, 1.57]) {   // two crossed cards per clump
        const hr = new Vector3(Math.cos(a + da), R(-0.2, 0.2), Math.sin(a + da)).normalize().multiplyScalar(s * 0.5);
        card(p, hr, new Vector3(R(-0.15, 0.15), 1, R(-0.15, 0.15)).normalize().multiplyScalar(s * 0.5), nn, flowering && r() < 0.8 ? CELLS.flower : CELLS.leaf, mulc(col, k), 0.25, 0.5, ph);
      }
    }
  }
  // tuft of grass: two or three crossed blades cards standing on the ground
  function grass(x, y, z, h, dry, col) {
    const a = r() * 3.14, ph = r() * 6.28;
    for (let i = 0; i < 2; i++) {
      const hr = new Vector3(Math.cos(a + i * 1.57), 0, Math.sin(a + i * 1.57)).multiplyScalar(h * 0.45);
      card(new Vector3(x, y - 0.05, z), hr, new Vector3(R(-0.1, 0.1), h * 0.5, R(-0.1, 0.1)), [new Vector3(0, 1, 0), new Vector3(0, 1, 0), new Vector3(0.2, 0.9, 0.3).normalize(), new Vector3(-0.2, 0.9, 0.3).normalize()], dry ? CELLS.dry : CELLS.grass, mulc(col, R(0.85, 1.15)), 0.0, 1.0, ph, 'bottom');
    }
  }
  // an Eldar pine: a straight trunk, whorls of needle plates every ~0.7 m, wide below and narrow to the top; the
  // lowest limbs dead and bare
  function pine(x, y, z, h, col, lightDir) {
    // an Eldar pine: a dark straight trunk; the crown in whorls (layers ~0.8 m apart with gaps between), each whorl a
    // ring of needle clumps (crossed cards) out along its limbs, wide below, narrow to the top; dead stubs below
    const crownBase = h * R(0.15, 0.28), R0 = h * R(0.24, 0.3), ph = r() * 6.28, centre = new Vector3(x, y + crownBase + (h - crownBase) * 0.4, z);
    const bark = [0.2, 0.15, 0.11];
    stick(new Vector3(x, y - 0.4, z), new Vector3(x + R(-0.2, 0.2), y + h * 0.97, z + R(-0.2, 0.2)), h * 0.022, h * 0.004, bark, 7);
    for (let yy = y + crownBase * 0.5; yy < y + crownBase; yy += R(0.5, 0.9)) {
      const a = r() * 6.28, l = R(0.5, 1.3);
      stick(new Vector3(x, yy, z), new Vector3(x + Math.cos(a) * l, yy - R(0, 0.3), z + Math.sin(a) * l), 0.035, 0.01, bark, 3);
    }
    const v = new Vector3();
    for (let yy = y + crownBase; yy < y + h; yy += R(0.6, 0.95)) {
      const t = (yy - y - crownBase) / (h - crownBase), rad = R0 * Math.pow(1 - t, 0.8) * R(0.8, 1.15) + 0.3, nl = 3 + Math.round(rad * 1.4);
      for (let i = 0; i < nl; i++) {
        const a = i / nl * 6.28 + R(-0.4, 0.4), L = rad * R(0.75, 1.05), out = new Vector3(Math.cos(a), 0, Math.sin(a));
        if (L > 0.9) stick(new Vector3(x, yy, z), new Vector3(x + out.x * L * 0.8, yy - L * 0.08, z + out.z * L * 0.8), 0.04 + 0.02 * (1 - t), 0.012, bark, 3);
        const nc = 1 + Math.round(L * 1.1);
        for (let c = 0; c < nc; c++) {
          const f = (c + 0.6) / nc, s = R(0.9, 1.4) * (0.6 + 0.5 * (1 - t)) * Math.min(1.6, 0.6 + L * 0.35);
          rndDir(v);
          const p = new Vector3(x + out.x * L * f + v.x * 0.25, yy - L * f * 0.1 + v.y * 0.15 + s * 0.1, z + out.z * L * f + v.z * 0.25);
          const nn = new Vector3().subVectors(p, centre).normalize().add(new Vector3(0, 0.4, 0)).normalize();
          const lit = Math.max(0, nn.dot(lightDir)), k = (0.62 + 0.38 * f) * (0.78 + 0.38 * lit) * (0.85 + 0.2 * t) * R(0.88, 1.1);
          const aa = r() * 3.14;
          for (const da of [0, 1.57]) card(p, new Vector3(Math.cos(aa + da), R(-0.15, 0.15), Math.sin(aa + da)).normalize().multiplyScalar(s * 0.5), new Vector3(R(-0.2, 0.2), 1, R(-0.2, 0.2)).normalize().multiplyScalar(s * 0.42), nn, r() < 0.6 ? CELLS.cypress : CELLS.juniper, mulc(col, k), 0.2 * (0.3 + t), 0.45 * (0.3 + t), ph);
          // and one flat plate under it, so the whorl reads as a layer from below
          card(p, new Vector3(Math.cos(aa), 0, Math.sin(aa)).multiplyScalar(s * 0.55), new Vector3(-Math.sin(aa), R(-0.1, 0.1), Math.cos(aa)).multiplyScalar(s * 0.5), nn, CELLS.cypress, mulc(col, k * 0.8), 0.2 * (0.3 + t), 0.45 * (0.3 + t), ph);
        }
      }
    }
  }
  // a cypress: dense sprays round the axis in a flame shape
  function cypress(x, y, z, h, col, lightDir) {
    const ph = r() * 6.28, Rm = h * R(0.12, 0.16), centre = new Vector3(x, y + h * 0.45, z);
    stick(new Vector3(x, y - 0.4, z), new Vector3(x, y + h * 0.5, z), h * 0.02, h * 0.01, [0.2, 0.15, 0.11], 5);
    const n = Math.round(h * 7);
    for (let i = 0; i < n; i++) {
      const t = Math.pow(r(), 0.85), yy = y + 0.6 + t * (h - 0.6), rad = Rm * Math.sin(Math.min(1, (1 - t) * 1.6 + 0.12) * Math.PI * 0.5) * (t < 0.1 ? 0.8 : 1);
      const a = r() * 6.28, out = new Vector3(Math.cos(a), 0, Math.sin(a)), s = h * R(0.12, 0.2) * (1 - t * 0.5);
      const p = new Vector3(x + out.x * rad * R(0.5, 1), yy, z + out.z * rad * R(0.5, 1));
      const nn = new Vector3(out.x, 0.35 + (t - 0.5) * 0.5, out.z).normalize();
      const lit = Math.max(0, nn.dot(lightDir)), k = (0.75 + 0.25 * t) * (0.78 + 0.4 * lit) * R(0.85, 1.12);
      card(p, new Vector3(-out.z, 0, out.x).multiplyScalar(s * 0.35), new Vector3(out.x * 0.25, 1, out.z * 0.25).normalize().multiplyScalar(s * 0.5), nn, CELLS.cypress, mulc(col, k), 0.15 * t, 0.35 * t + 0.1, ph);
    }
  }
  // a broadleaf tree: trunk, 3-6 limbs, a lumpy sub-crown at each limb's end
  function broadleaf(x, y, z, h, col, lightDir) {
    const ph = r() * 6.28, bark = [0.13, 0.11, 0.09], trunkTop = new Vector3(x + R(-0.3, 0.3), y + h * R(0.35, 0.5), z + R(-0.3, 0.3));
    stick(new Vector3(x, y - 0.4, z), trunkTop, h * 0.035, h * 0.025, bark, 7);
    const nl = 3 + Math.floor(r() * 4), centre = new Vector3(x, y + h * 0.65, z), crownR = h * R(0.3, 0.4);
    for (let i = 0; i < nl; i++) {
      const a = i / nl * 6.28 + R(-0.4, 0.4), o = crownR * R(0.4, 0.8);
      const end = new Vector3(x + Math.cos(a) * o, y + h * R(0.55, 0.88), z + Math.sin(a) * o);
      stick(trunkTop, end, h * 0.016, h * 0.005, bark, 5);
      const sub = crownR * R(0.45, 0.7), v = new Vector3();
      for (let k = 0; k < 14; k++) {
        rndDir(v); const sh = Math.pow(R(0.35, 1), 0.5);
        const p = new Vector3(end.x + v.x * sub * sh, end.y + v.y * sub * 0.8 * sh + sub * 0.2, end.z + v.z * sub * sh);
        const nn = new Vector3().subVectors(p, centre).normalize().add(new Vector3(0, 0.35, 0)).normalize();
        const lit = Math.max(0, nn.dot(lightDir)), kk = (0.6 + 0.4 * sh) * (0.78 + 0.38 * lit) * (0.8 + 0.25 * (p.y - y) / h) * R(0.88, 1.1);
        const s = sub * R(0.75, 1.1), aa = r() * 3.14;
        for (const da of [0, 1.57]) card(p, new Vector3(Math.cos(aa + da), R(-0.2, 0.2), Math.sin(aa + da)).normalize().multiplyScalar(s * 0.5), new Vector3(0, s * 0.5, 0), nn, CELLS.leaf, mulc(col, kk), 0.3, 0.6, ph);
      }
    }
  }

  function build() {
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('normal', new Float32BufferAttribute(N, 3));
    g.setAttribute('uv', new Float32BufferAttribute(UV, 2)); g.setAttribute('color', new Float32BufferAttribute(C, 3));
    g.setAttribute('aWind', new Float32BufferAttribute(WD, 2)); g.setIndex(new Uint32BufferAttribute(IDX, 1)); g.computeBoundingSphere();
    const w = new BufferGeometry();
    w.setAttribute('position', new Float32BufferAttribute(wood.p, 3)); w.setAttribute('normal', new Float32BufferAttribute(wood.n, 3));
    w.setAttribute('color', new Float32BufferAttribute(wood.c, 3)); w.setIndex(new Uint32BufferAttribute(wood.idx, 1)); w.computeBoundingSphere();
    return { cards: g, wood: w, count: vc / 4 };
  }
  return { ivyMat, ivyCurtain, juniper, shrub, grass, pine, cypress, broadleaf, build };
}

// the cards' material: atlas, alpha test, wind sway, the lighting normal kept for both sides, the night lamp light
export function vegMaterial(uniforms) {
  const m = new MeshStandardMaterial({ map: atlas(), vertexColors: true, alphaTest: 0.42, side: DoubleSide, roughness: 0.88, metalness: 0 });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uniforms);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime; attribute vec2 aWind; attribute vec3 aLamp; varying vec3 vLamp;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vLamp = aLamp;
        float wph = aWind.y, gust = 0.55 + 0.45 * sin(uTime * 0.37 + position.x * 0.02 + wph * 0.2);
        transformed += aWind.x * gust * (vec3(sin(uTime * 1.3 + wph + position.x * 0.06), 0.0, cos(uTime * 1.05 + wph * 1.3 + position.z * 0.05)) * 0.09
          + vec3(sin(uTime * 4.7 + wph * 17.0), sin(uTime * 5.3 + wph * 11.0) * 0.5, cos(uTime * 4.1 + wph * 13.0)) * 0.025);`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vLamp; uniform float uNight;')
      .replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;')
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.directDiffuse += diffuseColor.rgb * min(vLamp, vec3(3.0)) * uNight * 1.5;');
  };
  return m;
}

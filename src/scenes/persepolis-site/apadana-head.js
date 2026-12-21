// The relief figures' bearded profile head (pass 5c), from a separate study of one guard's head (an original model
// made for this project from analytic shapes, the scans only looked at): a rounded face with the cheek, the lidded
// almond eye, the straight nose and full lips; the hair bunched at the nape and the square beard in sloping rows of
// raised domed snail curls, each with its own spiral groove (seven courses at the nape, five in the beard); the
// fluted crown's rounded reeds over a fine band with the fringe of strands under it; the ear.
//
// It is one self-contained function, sent into apadana-sculpt.js' workers as source: the head is evaluated there as
// shapes, per kind of figure (the headgear, beard, hair, ear; its own curls, wear and chips from a seed), sampled
// into a grid at the resolution each job needs, and used as one more solid of the figure.
//
// Its own frame: millimetres, x toward the face, y DOWN, z out of the stone; the hat band's front at about (187, 87),
// the nose's tip (204, 170), the beard's tip (197, 236): head height (band to beard tip) 149 mm.
// Pass 5c changes to the study (its notes and the review): curls vary in size, place and wear per figure; the crown's
// reeds softer, their tops worn unevenly; the ear lower and back, its lower part under the hair; soft wear over the
// polished face and small chips along the outlines; the Median felt cap and the plain band for the other headgear.
export function headLib() {
  const { min, max, sqrt, exp, sin, cos, atan2, PI, hypot, abs, floor, round } = Math;
  const sat = (t) => min(1, max(0, t)), sq = (t) => t * t, bell = (t) => exp(-t * t);
  const step = (t) => sat(t) ** 2 * (3 - 2 * sat(t));
  const dome = (t) => sqrt(max(0, 1 - sq(t)));
  function merge(a, b, k) { if (a <= 0 || b <= 0) return max(a, b); return max(a, b) + sq(max(0, k - abs(a - b))) / (4 * k); }
  // value noise (for the wear and the chips)
  const hash = (i, j, s) => { let h = Math.imul(i, 374761393) ^ Math.imul(j, 668265263) ^ Math.imul(s, 2147483647); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const vnoise = (x, y, s) => { const i = floor(x), j = floor(y), fx = x - i, fy = y - j, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(i, j, s), b = hash(i + 1, j, s), c = hash(i, j + 1, s), d = hash(i + 1, j + 1, s); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
  // line segments and quadratic Beziers; closed paths give a positive distance inside
  function path(closed, ...coords) {
    let [x, y] = coords[0]; const seg = [];
    let bx0 = 1e9, by0 = 1e9, bx1 = -1e9, by1 = -1e9;
    function line(a, b) { const u = a - x, v = b - y; if (u || v) seg.push({ x, y, u, v, inv: 1 / (u * u + v * v) }); x = a; y = b; bx0 = min(bx0, a); bx1 = max(bx1, a); by0 = min(by0, b); by1 = max(by1, b); }
    bx0 = bx1 = x; by0 = by1 = y;
    for (const [a, b, c, d] of coords.slice(1)) {
      if (c === undefined) line(a, b);
      else { const X = x, Y = y; for (let i = 1; i <= 12; i++) { const t = i / 12, s = 1 - t; line(X * s * s + 2 * a * s * t + c * t * t, Y * s * s + 2 * b * s * t + d * t * t); } }
    }
    if (closed) line(...coords[0]);
    const f = (px, py, far = 1e9) => {
      // outside the box by more than `far`: only the sign and a lower bound matter
      const ox = max(bx0 - px, px - bx1, 0), oy = max(by0 - py, py - by1, 0);
      if (ox > far || oy > far) return closed ? -hypot(ox, oy) : hypot(ox, oy);
      let dist = 1e8, inside = false;
      for (const p of seg) {
        const a = px - p.x, b = py - p.y, t = sat((a * p.u + b * p.v) * p.inv);
        dist = min(dist, sq(a - t * p.u) + sq(b - t * p.v));
        if (closed && (b < 0) !== (b < p.v) && a < b * p.u / p.v) inside = !inside;
      }
      return (closed && !inside ? -1 : 1) * sqrt(dist);
    };
    return f;
  }
  const solid = (...p) => path(true, ...p), line = (...p) => path(false, ...p);
  // the shared shapes (the same for every figure)
  const face = solid([91, 111], [186, 86], [193, 99, 193, 121], [195, 126, 193, 132], [191.8, 136, 193.5, 142], [202.5, 166], [204, 170, 200, 171.5], [194, 172.5, 193, 175],
    [192, 178, 195, 181], [197, 183, 194.4, 184.3], [196.3, 188, 193.5, 190], [192, 193, 194, 201], [156, 213], [95, 170]);
  const brow = line([139, 134], [158, 123, 178, 123.5], [187, 123, 192, 130]);
  const ala = line([183, 171], [184, 164, 190, 166], [193, 168, 198, 168.5]);
  const nostril = line([185.5, 172], [186, 168.5, 191.5, 171]);
  const mouth = line([181, 185.2], [188, 183, 194.8, 184.3]);
  const moustache = line([186, 170], [181, 173, 181, 178], [180, 184, 175, 182], [171, 180, 174, 177], [176, 176, 176.5, 178]);
  const lip1 = line([183, 183.8], [188, 180, 194, 181.7]), lip2 = line([182, 186], [191, 188.5, 194, 186.2]);
  const locks = solid([23, 145], [49, 129, 86, 122], [146, 105], [135, 127, 120, 151], [91, 201, 67, 202], [26, 205, 23, 145]);
  const beardS = solid([108, 163], [122, 138], [141, 167, 174, 175], [189, 188], [193, 196], [197, 236], [169, 233, 142, 222], [107, 209, 107, 180]);
  // the ear, two placings (pass 5c): the guards' (the scan) 32 mm lower and 2 mm back, most of it under the hair bunch,
  // only its back rim showing; the delegates' (cm-relief) in front of the bunch at the eye's height, over the hair
  const earAt = (EX, EY) => ({ EX, EY,
    S: solid([23 + EX, 145 + EY], [21 + EX, 137 + EY, 13 + EX, 126 + EY], [2 + EX, 102 + EY, 22 + EX, 95 + EY], [40 + EX, 91 + EY, 42 + EX, 110 + EY], [35 + EX, 128 + EY, 33 + EX, 141 + EY]),
    rim: line([21 + EX, 133 + EY], [2 + EX, 105 + EY, 21 + EX, 99 + EY], [39 + EX, 94 + EY, 39 + EX, 112 + EY], [37 + EX, 118 + EY, 33 + EX, 116 + EY]),
    inner: line([26 + EX, 126 + EY], [21 + EX, 112 + EY, 31 + EX, 110 + EY], [34 + EX, 108 + EY, 30 + EX, 106 + EY]) });
  const EAR_BACK = earAt(-2, 32), EAR_FRONT = earAt(93, 24);
  const fringe = solid([47, 105], [187, 84], [193, 103], [171, 111, 143, 120], [39, 149]);
  const roll = line([27, 144], [115, 115, 188, 96]);
  const bandY = (x) => 109 - 0.112 * (x - 47) - 0.00033 * sq(x - 47);
  // the Median felt cap: a soft dome from the band up, its crown a little forward
  const capS = solid([40, 112], [44, 62, 80, 40], [120, 24, 160, 38], [196, 56, 194, 88], [192, 96], [120, 104, 40, 112]);
  // the head with the skull filled up from the band (under the other headgear, which the figure adds as its own solids)
  const skull = solid([46, 112], [46, 70], [120, 60], [176, 64], [188, 90], [120, 104, 46, 112]);

  // v: { crown: 'fluted' | 'cap' | 'band' | 'none', hair, beard, ear, seed, wear (0..1) }
  function build(v) {
    const seed = (v.seed | 0) + 7, wear = v.wear ?? 0.4;
    let rs = seed * 9301 + 49297;
    const rnd = () => { rs = (Math.imul(rs, 1664525) + 1013904223) >>> 0; return rs / 4294967296; };
    // the curls: staggered courses on quadratic arcs, each with its own size, place, wind and wear
    const curls = [];
    const row = (n, x, y, cx, cy, X, Y, r) => {
      for (let i = 0; i < n; i++) {
        const t = (i + (rnd() - 0.5) * 0.12) / (n - 1), s = 1 - t, k = curls.length;
        curls.push({ x: x * s * s + 2 * cx * s * t + X * t * t + 0.32 * sin(k * 7) + (rnd() - 0.5) * 1.3,
          y: y * s * s + 2 * cy * s * t + Y * t * t + 0.33 * cos(k * 5) + (rnd() - 0.5) * 1.2, r: r * (1 + 0.035 * sin(k * 12) + (rnd() - 0.5) * 0.12),
          phase: 0.48 * sin(k * 3.7) + 0.25 * cos(k) + rnd() * 0.8, w: wear * rnd() ** 1.5, chip: rnd() < 0.035 * (0.5 + wear) ? 0.5 + rnd() * 0.3 : 1, ca: rnd() * 6.283 });
      }
    };
    row(10, 27, 145, 80, 127, 136, 114, 6.3); row(10, 27, 157, 79, 142, 131, 127, 6.3); row(9, 29, 169, 76, 156, 122, 141, 6.4);
    row(8, 33, 180, 76, 169, 112, 155, 6.5); row(7, 40, 190, 76, 181, 104, 169, 6.5); row(5, 51, 197, 75, 191, 93, 183, 6.5); row(2, 64, 200, 70, 199, 76, 197, 6.2);
    const hairCount = curls.length;
    const E = v.earFront ? EAR_FRONT : EAR_BACK, EX = E.EX, EY = E.EY, eLift = v.earFront ? 8 : 0;
    if (v.ear && v.earFront) for (const c of curls) if (E.S(c.x, c.y) > -c.r * 0.6) c.hide = true;   // the curls the ear covers
    row(6, 125, 149, 143, 169, 170, 174, 5.75); row(7, 119, 159, 143, 180, 176, 186, 5.9); row(9, 114, 169, 144, 193, 188, 198, 6);
    row(9, 113, 181, 144, 204, 189, 209, 6); row(8, 117, 195, 148, 216, 190, 220, 6.13); row(7, 128, 210, 155, 224, 191, 231, 6.15);
    // a bucket grid over the curls (8 mm)
    const B = new Map();
    curls.forEach((c, i) => { for (let gx = floor((c.x - 8) / 8); gx <= floor((c.x + 8) / 8); gx++) for (let gy = floor((c.y - 8) / 8); gy <= floor((c.y + 8) / 8); gy++) { const k = gx * 1000 + gy; if (!B.has(k)) B.set(k, []); B.get(k).push(i); } });
    // the crown's reeds: each its own top height and wear
    const tops = [19, 14, 10, 7, 5, 4, 4, 5, 7].map((t) => t + (rnd() - 0.5) * 2.2), rw = tops.map(() => wear * (0.3 + rnd() * 0.7));
    let FINE = 1;
    function bosses(x, y, hair) {
      let lift = 0;
      const L = B.get(floor(x / 8) * 1000 + floor(y / 8)); if (!L) return 0;
      for (const i of L) {
        if (hair !== i < hairCount || curls[i].hide) continue;
        const c = curls[i], a = (x - c.x) / c.r, b = (y - c.y) / c.r;
        if (a * a + b * b >= 1.09) continue;
        const r = sqrt(a * a + b * b), theta = (atan2(b, a) + c.phase) / (2 * PI), turns = (r - 0.21) / 0.485 - theta;
        const furrow = bell((turns - round(turns)) / 0.167) * step((r - 0.13) / 0.16) * step((0.99 - r) / 0.18);
        let cap = (hair ? 3.45 : 3.02) * (1 - 0.3 * c.w) * dome(r / 1.05) * step((1.045 - r) / 0.21) + 0.5 * (1 - c.w) * bell(r / 0.25) - FINE * 0.64 * (1 - 0.55 * c.w) * furrow;
        if (c.chip < 1) cap = min(cap, 3.2 * c.chip + 1.4 * (a * cos(c.ca) + b * sin(c.ca)));   // a curl's top broken off, a tilted plane
        lift = merge(lift, cap, 0.35);
      }
      return lift;
    }
    // the soft wear of the polished face: broad shallow undulations, and chips along the outlines
    const soft = (x, y) => (vnoise(x / 9, y / 9, seed) - 0.5) * (0.25 + 0.5 * wear) + (vnoise(x / 3.5, y / 3.5, seed + 3) - 0.5) * 0.18 * wear;
    const chipAt = (x, y) => step((vnoise(x / 6, y / 6, seed + 11) * 0.75 + vnoise(x / 2.2, y / 2.2, seed + 5) * 0.25 - 0.8 + 0.08 * wear) / 0.06);
    // a section rounding over to a steep wall at half height; near the outline small chips take bites out of it
    function edge(d, w, h, cut = 0.5, cx = 0, cy = 0) {
      let z = h * step((d + 0.48) / 1.05) * (cut + (1 - cut) * dome(1 - sat(d / w)));
      if (wear > 0 && d < 3.5 && d > -1 && z > 0) z *= 1 - 0.4 * chipAt(cx, cy) * (1 - sat(d / 3.5));
      return z;
    }
    function portrait(x, y) {
      const d = face(x, y, 2);
      if (d < -0.5) return 0;
      const g = (a, b, u, w) => bell((x - a) / u) * bell((y - b) / w);
      let z = 16.5 + 2.7 * g(152, 155, 29, 19) + 1.1 * g(163, 116, 32, 20);
      z -= 3.9 * g(170, 139, 24, 10) + 1.7 * g(178, 146, 12, 12);
      const r = brow(x, y);
      z += step((x - 136) / 21) * (2.5 * bell(r / 5.7) + 0.82 * bell(r / 1.9));
      // the lids round a convex almond, both tapering at the outer corner
      const t = (x - 150) / 33, u = sat(t), arch = 4 * u * (1 - u);
      const hi = 140 - 2.5 * u - 4.8 * arch, lo = 140 - 2.5 * u + 6.8 * arch;
      const fade = step((t + 0.08) / 0.25) * step((1.06 - t) / 0.14);
      const a = y - hi, b = lo - y;
      z += fade * ((2.2 + 2.25 * dome((y - (hi + lo) / 2) / 6.8) * arch) * sqrt(arch) * step((min(a, b) + 1.2) / 2.5)
        + 2.25 * bell((a + 1.1) / 1.5) - FINE * 0.85 * bell((a - 0.45) / 0.63)
        + 0.95 * bell((b + 1.15) / 1.15) - FINE * 0.34 * bell((b - 0.35) / 0.65));
      // the bridge and the tip, the front nearly planar down to the nose's wing
      z += step((y - 120) / 14) * step((175 - y) / 6) * 4.25 * bell((x - 185 - 0.28 * (y - 135)) / 9);
      z += 1.7 * g(196, 167, 7, 5) + 2.1 * bell(ala(x, y) / 2.5) - FINE * 1.6 * bell(nostril(x, y) / 1.05);
      z -= 1.65 * g(190, 175, 7, 3.2) + 1.5 * g(191, 191, 7, 2);
      z += 1.65 * bell(lip1(x, y) / 1.8) + 2.15 * bell(lip2(x, y) / 2.15) - FINE * 1.22 * bell(mouth(x, y) / 0.72);
      return edge(d, 19, z + soft(x, y), 0.57, x, y);
    }
    function auricle(x, y) {
      const d = E.S(x, y, 2);
      if (d < -0.5) return 0;
      let h = 12 + eLift - 3.1 * bell((x - 27 - EX) / 7) * bell((y - 113 - EY) / 8) + 3.2 * bell(E.rim(x, y) / 3.1) + 2.5 * bell(E.inner(x, y) / 2);
      h += 2.9 * bell((hypot(x - 25 - EX, (y - 137 - EY) * 0.84) - 6.4) / 1.7);
      return edge(d, 8, h, 0.5, x, y);
    }
    function band(x, y, z, ridge = true) {   // the fillet over the brow and the fringe of strands under it
      if (v.hair) {
        const b = y - bandY(x), p = fringe(x, y, 2);
        let h = edge(p, 9, 14.3 + FINE * 0.18 * step((roll(x, y) - 3) / 6) * cos(2 * PI * (x + 0.18 * b) / 2.55), 0.5, x, y);
        h += 3.5 * bell(roll(x, y) / 6.2) * step(p + 1);
        z = merge(z, h, 1);
      }
      if (!ridge) return z;
      const b = y - bandY(x);
      return merge(z, edge(min(2.65 - abs(b), x - 45, 190 - x), 2.6, 16.8, 0.74, x, y), 0.75);
    }
    function crown(x, y) {
      if (y > 151) return 0;
      // the fan projected onto a common baseline, so the reeds narrow at the fillet
      const f = sat((x - 47) / 140), base = 109 - 16 * f - 6 * f * f;
      const vv = sat((base - y) / (90 - 10 * f));
      const left = 47 - 29 * vv, right = 187 + 19 * vv;
      const t = (x - left) * 9 / (right - left), u = t - floor(t);
      const j = min(8, max(0, floor(t)));
      const top = tops[j];
      // pass 5c: the reeds' section softer (the grooves between them rounded, not knife-cut), their tops worn
      const arc = sqrt(1.04 - sq(2 * u - 1)) ** 0.7;
      const d = min(x - left, right - x, base - y + 2, (y - top - 8 + 8 * dome(0.96 * (2 * u - 1))));
      const wt = rw[j] * (1 - step((y - top) / 30));
      let z = edge(d, 12, 12.4 + 1.8 * arc + 0.8 * sin(PI * f) - 2.2 * wt * (0.6 + 0.4 * vnoise(x / 4, y / 4, seed + 17)), 0.5, x, y);
      if (y > 78) z = band(x, y, z);
      return z;
    }
    function felt(x, y) {   // the Median cap: a soft dome rounding over its whole edge, the band at its foot
      const d = capS(x, y, 2);
      let z = d > -0.5 ? edge(d, 24, 14.5 + 3.2 * (1 - sq(sat(hypot((x - 120) / 84, (y - 66) / 56)))) + soft(x, y) * 0.6, 0.45, x, y) : 0;
      const b = y - bandY(x) - 1;
      z = merge(z, edge(min(3.2 - abs(b), x - 41, 193 - x), 3, 17.2, 0.7, x, y), 0.9);
      return z;
    }
    function skullFill(x, y) { const d = skull(x, y, 2); return d > -0.5 ? edge(d, 10, 14.3, 0.5, x, y) : 0; }
    function relief(x, y) {
      let z = 0;
      z = max(z, portrait(x, y));
      if (v.ear && !v.earFront) z = max(z, auricle(x, y));
      if (v.crown === 'fluted') z = max(z, crown(x, y));
      else if (v.crown === 'cap') z = max(z, felt(x, y), y > 78 && v.hair ? band(x, y, 0) * 0.98 : 0);
      else if (v.crown === 'band') z = max(z, band(x, y, skullFill(x, y)));
      else z = max(z, skullFill(x, y), v.hair && y > 78 ? band(x, y, 0, false) : 0);
      if (y > 100) {
        if (v.hair) {
          const l = locks(x, y, 12);
          if (l > -10) { const h = 15.35 + 1.4 * bell((x - 71) / 41) * bell((y - 160) / 35); z = merge(z, edge(l + 4.5, 14, h + soft(x, y) * 0.5, 0.5, x, y), 1.3) + bosses(x, y, true) * sat((l + 5) / 1.5); }   // (no curls off the bunch)
        }
        if (v.beard) {
          const b = beardS(x, y, 12);
          if (b > -10) { const h = 16.1 - 4.7 * sat((y - 157) / 78); z = merge(z, edge(b + 2.5, 11, h, 0.5, x, y), 1.65) + bosses(x, y, false) * (0.71 + 0.29 * step((y - 158) / 35)) * sat((b + 3) / 1.5); }
          if (x > 164 && y > 160 && y < 190) { const m = moustache(x, y); z = merge(z, edge(3.35 - m, 3.35, 19 - 0.09 * (y - 170), 0.69, x, y), 0.7); }
        }
      }
      if (v.ear && v.earFront) z = merge(z, auricle(x, y), 0.8);   // over the hair, between the bunch and the beard
      return z;
    }
    return {
      form: (x, y) => { FINE = 0; return relief(x, y); },
      full: (x, y) => { FINE = 1; return relief(x, y); },
    };
  }
  // the head sampled over its box (x -4..210, y 0..240 mm) at res mm: form (no fine grooves), fine (the grooves:
  // the curls' spirals, the lids' creases, the nostril, the lips' parting, the strands; 0 unless wanted), slope (the
  // largest slope within ~3 mm: the distance estimate's bound), all in mm
  const X0 = -4, Y0 = 0, X1 = 210, Y1 = 240;
  // dil: [mm sideways, mm up]: the head made that much fuller (the meshes stand a little proud of the atlas)
  function grid(v, res, wantFine, dil = null) {
    const H = build(v), nx = Math.ceil((X1 - X0) / res) + 1, ny = Math.ceil((Y1 - Y0) / res) + 1;
    const form = new Float32Array(nx * ny), fine = wantFine ? new Float32Array(nx * ny) : null;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const x = X0 + i * res, y = Y0 + j * res, k = j * nx + i, a = H.form(x, y);
      form[k] = a;
      if (fine) fine[k] = H.full(x, y) - a;
    }
    // a light pass smooths sub-cell chatter along the steep cuts (the study's finishing pass)
    if (res < 1) { const r = form.slice(); for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const k = j * nx + i; form[k] = 0.56 * r[k] + 0.11 * (r[k - 1] + r[k + 1] + r[k - nx] + r[k + nx]); } }
    if (dil && dil[0] > 0) {
      const R = max(1, round(dil[0] / res)), t = new Float32Array(nx * ny), u = new Float32Array(nx * ny);
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { let m = 0; for (let di = -R; di <= R; di++) m = max(m, form[j * nx + min(nx - 1, max(0, i + di))]); t[j * nx + i] = m; }
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { let m = 0; for (let dj = -R; dj <= R; dj++) m = max(m, t[min(ny - 1, max(0, j + dj)) * nx + i]); u[j * nx + i] = m; }
      for (let k = 0; k < nx * ny; k++) form[k] = u[k] > 0.05 ? max(form[k] + dil[1], u[k]) : 0;
    }
    const sl = new Float32Array(nx * ny), sl2 = new Float32Array(nx * ny);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const k = j * nx + i, gx = (form[j * nx + min(nx - 1, i + 1)] - form[j * nx + max(0, i - 1)]) / (2 * res), gy = (form[min(ny - 1, j + 1) * nx + i] - form[max(0, j - 1) * nx + i]) / (2 * res);
      sl[k] = hypot(gx, gy);
    }
    const loc = sl.slice(), R = max(1, Math.ceil(3 / res));
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { let m = 0; for (let di = -R; di <= R; di++) m = max(m, sl[j * nx + min(nx - 1, max(0, i + di))]); sl2[j * nx + i] = m; }
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { let m = 0; for (let dj = -R; dj <= R; dj++) m = max(m, sl2[min(ny - 1, max(0, j + dj)) * nx + i]); sl[j * nx + i] = m; }
    // the distance (mm) from an empty sample to the head's outline (a chamfer pass each way)
    const cham = (out) => {
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const k = j * nx + i; let m = out[k]; if (!m) continue;
      if (i > 0) m = min(m, out[k - 1] + D1); if (j > 0) { m = min(m, out[k - nx] + D1); if (i > 0) m = min(m, out[k - nx - 1] + D2); if (i < nx - 1) m = min(m, out[k - nx + 1] + D2); } out[k] = m; }
    for (let j = ny - 1; j >= 0; j--) for (let i = nx - 1; i >= 0; i--) { const k = j * nx + i; let m = out[k]; if (!m) continue;
      if (i < nx - 1) m = min(m, out[k + 1] + D1); if (j < ny - 1) { m = min(m, out[k + nx] + D1); if (i < nx - 1) m = min(m, out[k + nx + 1] + D2); if (i > 0) m = min(m, out[k + nx - 1] + D2); } out[k] = m; }
    };
    // out: from an empty sample to the head; inn: from a sample on the head to its outline
    const out = new Float32Array(nx * ny), inn = new Float32Array(nx * ny), D1 = res, D2 = res * Math.SQRT2;
    for (let k = 0; k < nx * ny; k++) { out[k] = form[k] > 0.05 ? 0 : 1e4; inn[k] = form[k] > 0.05 ? 1e4 : 0; }
    cham(out); cham(inn);
    // the highest point within ~4 mm (outside the head, below that height the distance is the outline's, sideways)
    const hn = new Float32Array(nx * ny), hn2 = new Float32Array(nx * ny), R4 = max(1, Math.ceil(4 / res));
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { let m = 0; for (let di = -R4; di <= R4; di++) m = max(m, form[j * nx + min(nx - 1, max(0, i + di))]); hn2[j * nx + i] = m; }
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { let m = 0; for (let dj = -R4; dj <= R4; dj++) m = max(m, hn2[min(ny - 1, max(0, j + dj)) * nx + i]); hn[j * nx + i] = m; }
    return { x0: X0, y0: Y0, res, nx, ny, form, fine, slope: sl, loc, out, inn, hn };
  }
  return { grid, box: [X0, Y0, X1, Y1] };
}

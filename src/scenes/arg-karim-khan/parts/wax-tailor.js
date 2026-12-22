// The tailor's kit of the wax figures: garments laid over a skeleton of the people library (its joints and body sections) as open or
// closed shells with folds, braided edges and shaded creases, and the hair, beards and wound turbans. Everything is written in the
// figure's own frame (it faces +z, its left is +x) and collected per cloth, so that all figures together are a few meshes.
import { BufferGeometry, Color, Float32BufferAttribute, Matrix4, Mesh, Quaternion, Vector3 } from 'three';
import { ell, sm, lerp, bump, tube } from '../../../lib/people/mesh.js';
import { torsoSec, armProf, legProf } from '../../../lib/people/body.js';
import { headDeform } from '../../../lib/people/figure.js';

const TAU = Math.PI * 2, V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z), Y = V(0, 1, 0), Z = V(0, 0, 1), TILE = .16;
const front = (th) => { const a = ((th % TAU) + TAU) % TAU; return a > Math.PI ? a - TAU : a; };
// creases: a few waves that wander, -1..1 (whole multiples of `a`, so that they close round a garment)
const wave = (a, b, s) => .55 * Math.sin(a + s + .5 * Math.sin(b * .7 + s)) + .3 * Math.sin(a * 2 - b + s * 2.3) + .15 * Math.sin(a * 3 + b * 1.6 - s);

export function tailor() {
  const bags = new Map(); let M = new Matrix4(), seed = 1;
  const K = {
    place(m, s) { M = m; seed = s; },
    // a sheet of nu x nv cells; f(u, v) -> [point, U, V, shade]
    grid(cloth, colour, nu, nv, f) {
      if (!bags.has(cloth)) bags.set(cloth, { p: [], n: [], t: [], c: [], i: [] });
      const B = bags.get(cloth), base = B.p.length / 3, C = new Color(colour), P = [];
      for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const [p, a, b, k = 1] = f(i / nu, j / nv); P.push(p.clone()); const q = p.clone().applyMatrix4(M); B.p.push(q.x, q.y, q.z); B.t.push(a, b); B.c.push(C.r * k, C.g * k, C.b * k); }
      const at = (i, j) => P[j * (nu + 1) + i], shut = P[0].distanceTo(at(nu, 0)) < 1e-4 && at(0, nv).distanceTo(at(nu, nv)) < 1e-4, d1 = V(), d2 = V(), R = new Quaternion().setFromRotationMatrix(M);
      for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
        const l = i ? i - 1 : shut ? nu - 1 : 0, r = i < nu ? i + 1 : shut ? 1 : nu;
        d1.subVectors(at(r, j), at(l, j)); d2.subVectors(at(i, Math.min(nv, j + 1)), at(i, Math.max(0, j - 1))); d1.cross(d2); if (d1.lengthSq() < 1e-16) d1.set(0, 1, 0); d1.normalize().applyQuaternion(R); B.n.push(d1.x, d1.y, d1.z);
      }
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = base + j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; B.i.push(a, b, c, b, d, c); }
    },
    // a shell round rings { c, u, v, r(th), s, shade? }: whole, or open in front between -open(j) and +open(j), its edges braided
    shell(cloth, colour, rings, { n = 56, open = null, braid = null, folds = null, tiles = 7, hem = true } = {}) {
      const nv = rings.length - 1, pt = (j, th, lift = 0) => { const R = rings[j], q = folds ? folds(th, j / nv, R) : 0, r = R.r(th) + q + lift; return [R.c.clone().addScaledVector(R.u, Math.sin(th) * r).addScaledVector(R.v, Math.cos(th) * r), q]; };
      const depth = folds ? .013 : 1, strip = (cl, co, k, a0, a1, lift, U) => K.grid(cl, co, k, nv, (u, v) => { const j = Math.round(v * nv), th = lerp(a0(j), a1(j), u), [p, q] = pt(j, th, lift); return [p, U(u, th), rings[j].s / TILE, (rings[j].shade ?? 1) * (1 + Math.max(-.42, Math.min(.12, q / depth * .34)))]; });
      const a = open ? (j) => Math.max(1e-3, open(j / nv)) : () => 0;
      strip(cloth, colour, n, a, (j) => TAU - a(j), 0, (u, th) => th / TAU * tiles);
      if (braid && open) for (const s of [1, -1]) { const w = (j) => braid.w / Math.max(.09, rings[j].r(a(j))); strip(braid.cloth || 'braid', braid.colour || 0xffffff, 3, (j) => s * a(j), (j) => s * (a(j) + w(j)), .004, (u) => u); }
      if (hem) K.grid(cloth, colour, n, 1, (u, v) => { const th = lerp(a(nv), TAU - a(nv), u), [p] = pt(nv, th); return [p.lerp(rings[nv].c, .08 * v), th / TAU * tiles, 0, v ? .3 : .7]; });
      if (braid?.hem) { K.grid(braid.cloth || 'braid', braid.colour || 0xffffff, n, 1, (u, v) => { const th = lerp(a(nv), TAU - a(nv), u), [p] = pt(nv, th, .004), [q] = pt(nv - 1, th, .004), l = p.distanceTo(q); return [p.lerp(q, Math.min(1, v * braid.w / l)), v, th / TAU * 9, 1]; }); }
    },
    // a cloth laid on a shell: rings j0..j1, from the angle a0 to a1
    over(cloth, colour, rings, j0, j1, a0, a1, lift, folds) {
      const n = j1 - j0; K.grid(cloth, colour, 14, n, (u, v) => { const j = j0 + Math.round(v * n), R = rings[j], x = lerp(a0, a1, u) + .03 * Math.sin(v * 9 + seed), q = folds(x, j / (rings.length - 1)), w = .003 * Math.sin(u * 17 + v * 4), r = R.r(x) + q + lift + w; return [R.c.clone().addScaledVector(R.u, Math.sin(x) * r).addScaledVector(R.v, Math.cos(x) * r), u * 1.1, R.s / TILE, 1 + w * 50]; });
    },
    // the body's sections from t0 up to t1, `ease` off the skin
    trunk(b, sk, t0, t1, ease, nv = 20) {
      const h = torsoSec(b, 0);
      return Array.from({ length: nv + 1 }, (_, i) => { const t = lerp(t1, t0, i / nv), { c, q } = sk.spine(Math.min(1, t)), sec = torsoSec(b, t), e = ease * (1 - .55 * sm(.86, 1, t)); return { c, u: V(1, 0, 0).applyQuaternion(q), v: Z.clone().applyQuaternion(q), t, s: (1 - t) * b.T, r: (th) => (t < 0 ? Math.max(sec(th), h(th)) : sec(th)) + e }; });
    },
    // from the waist down over hips and seat to a hem at height y: hangs straight whatever the lean of the back
    skirt(b, sk, y, ease, flare, { t = .2, nv = 20, back = 0, frontOut = 0 } = {}) {
      const { c, q } = sk.spine(t), sec = torsoSec(b, t), down = V(0, -1, 0).applyQuaternion(q), H = c.y - y, out = [], at = c.clone();
      for (let i = 0; i <= nv; i++) {
        const f = i / nv, h = f * H, g = sm(0, .13, h), qq = q.clone().slerp(new Quaternion(), g); if (i) at.addScaledVector(down.clone().lerp(V(0, -1, 0), g).normalize(), H / nv);
        const hip = ell(.172 + ease + flare * f, .108 + ease + frontOut * f + flare * f * .7, .128 + back * sm(0, .12, h) + ease + flare * f * .9, 2.2);
        out.push({ c: at.clone(), u: V(1, 0, 0).applyQuaternion(qq), v: Z.clone().applyQuaternion(qq), s: (1 - t) * b.T + h, t: t - f, f, r: (th) => lerp(sec(th) + ease, hip(th), sm(0, .1, h)) });
      }
      return out;
    },
    // over the thighs and down the shins of someone seated on a bench, both legs under one cloth
    lap(b, sk, { ease = .02, hem = .1, flare = .03, nv = 34, wide = 0 } = {}) {
      const k = sk.knee[1].clone().lerp(sk.knee[-1], .5), a = sk.ankle[1].clone().lerp(sk.ankle[-1], .5), half = Math.abs(sk.knee[1].x - sk.knee[-1].x) / 2, end = V(k.x, a.y - b.ankleH + hem, a.z + .01);
      const R = tube([sk.Pc.clone().add(V(0, -.015, -.05)), sk.Pc.clone().lerp(k, .5).add(V(0, .004, 0)), k.clone().add(V(0, -.004, -.012)), k.clone().lerp(end, .5), end], () => 0, Y.clone(), nv), kf = .5;
      return R.map(({ c, t, v, s }) => { const f = s / R.L, w = f < kf ? lerp(.19, half + .068, sm(0, kf, f)) : lerp(half + .068, half + .062 + flare, sm(kf, 1, f)), e = ell(w + ease + wide * sm(.1, .6, f), lerp(.1, .062, sm(0, kf, f)) + ease + flare * .5 * sm(kf, 1, f), lerp(.1, .078, sm(0, kf, f)) + ease + flare * .7 * sm(kf, 1, f), 2.7);
        return { c, v, u: V().crossVectors(t, v).normalize(), s, f, r: (th) => e(th) - (.03 + .01 * f) * Math.exp(-((front(th) / .42) ** 2)) * sm(.12, .42, f) * (1 - .4 * sm(.6, 1, f)) }; });
    },
    // a sleeve from the shoulder to `to` metres down the arm
    sleeve(cloth, colour, b, sk, s, { ease = .014, to = 99, flare = 0, tiles = 3, braid = null, cuff = 0, wr = 1 } = {}) {
      const mid = sk.sh[s].clone().lerp(sk.wrist[s], .5), f = sk.elbow[s].clone().sub(mid), fr = f.lengthSq() > 1e-4 ? f.normalize().negate() : Z.clone(), L = b.upper + b.fore, end = Math.min(L - .006, to);
      const T = tube([sk.sh[s].clone().add(V(-s * .012, .004, 0)), sk.elbow[s], sk.wrist[s]], () => 0, fr, 46), rows = T.filter((r) => r.s <= end), nv = rows.length + 4, cu = V();
      const line = (r, th, k, off, lift = 0) => { cu.crossVectors(r.t, r.v).normalize(); const q = wr * (.0065 * Math.sin(r.s * 78 + 1.6 * Math.sin(th + seed) + seed) * (bump(r.s, b.upper, .085) + .55 * bump(r.s, end - .05, .05) + .3 * bump(r.s, .1, .07)) + .003 * wave(th * 2, r.s * 22, seed + s)), rad = (armProf(b, r.s, th, ease + flare * sm(.05, end, r.s)) + q + lift) * k; return [r.c.clone().addScaledVector(r.t, -off).addScaledVector(cu, Math.sin(th) * rad).addScaledVector(r.v, Math.cos(th) * rad), q]; };
      K.grid(cloth, colour, 22, nv, (u, v) => { const j = Math.round(v * nv), th = u * TAU; if (j < 3) { const a = j / 3 * Math.PI / 2, [p, q] = line(rows[0], th, Math.max(.02, Math.sin(a)), .036 * Math.cos(a)); return [p, u * tiles, 0, 1 + q * 20]; } const last = j >= nv - 1, r = rows[Math.min(rows.length - 1, j - 3)], [p, q] = line(r, th, j === nv ? .5 : last ? .74 : 1, j === nv ? .03 : last ? .004 : 0); return [p, u * tiles, r.s / TILE, j === nv ? .1 : last ? .3 : 1 + Math.max(-.4, Math.min(.12, q * 34))]; });
      const ring = (cl, co, s0, s1, lift, tl, sw = 0) => { const rs = T.filter((r) => r.s >= s0 - .006 && r.s <= s1 + .006); if (rs.length > 1) K.grid(cl, co, 22, rs.length - 1, (u, v) => { const r = rs[Math.round(v * (rs.length - 1))], [p] = line(r, u * TAU, 1, 0, lift + sw * v); return [p, sw ? u * tl : v, sw ? v : u * tl, 1]; }); };
      if (braid) ring(braid.cloth || 'braid', braid.colour || 0xffffff, end - braid.w, end, .004, 5);
      if (cuff) { ring(cloth, colour, end - cuff, end, .013, tiles, .006); ring('braid', 0xffffff, end - .024, end, .021, 6); }
      return { T, end };
    },
    legs(cloth, colour, b, sk, s0, s1, ease) { for (const s of [1, -1]) { const T = tube([sk.hip[s], sk.knee[s], sk.ankle[s]], () => 0, Z.clone(), 26).filter((r) => r.s >= s0 && r.s <= s1), cu = V(); K.grid(cloth, colour, 16, T.length - 1, (u, v) => { const r = T[Math.round(v * (T.length - 1))], th = u * TAU, rad = legProf(b, r.s, th, ease) + .002 * wave(th * 2, r.s * 30, s); cu.crossVectors(r.t, r.v).normalize(); return [r.c.clone().addScaledVector(cu, Math.sin(th) * rad).addScaledVector(r.v, Math.cos(th) * rad), u * 2, r.s / TILE, 1]; }); } },
    rod(cloth, colour, pts, rad, n = 10, k = 24) { const T = tube(pts, () => 0, Math.abs(pts[1].clone().sub(pts[0]).normalize().y) > .9 ? Z.clone() : Y.clone(), k), cu = V(); K.grid(cloth, colour, n, k, (u, v) => { const r = T[Math.round(v * k)], th = u * TAU, q = typeof rad === 'function' ? rad(v, th) : rad; cu.crossVectors(r.t, r.v).normalize(); return [r.c.clone().addScaledVector(cu, Math.sin(th) * q).addScaledVector(r.v, Math.cos(th) * q), u * 2, v * 3, 1]; }); },
    ball(cloth, colour, c, r, sy = 1) { K.grid(cloth, colour, 10, 6, (u, v) => { const a = u * TAU, h = v * Math.PI; return [c.clone().add(V(r * Math.sin(h) * Math.cos(a), r * sy * Math.cos(h), r * Math.sin(h) * Math.sin(a))), u, v, 1]; }); },

    // ---- the head's own frame
    onHead: (sk, p) => p.applyQuaternion(sk.qH).add(sk.head),
    skin(b, a, y) { const { hw, hh, hd } = b.head, s = Math.sqrt(Math.max(0, 1 - (y / hh) ** 2)); return headDeform(V(Math.sin(a) * hw * s, y, Math.cos(a) * hd * s), 1, 0); },
    // a full beard from ear to ear, `len` below the chin, with a moustache
    beard(b, sk, colour, len, broad = 1) {
      const J = -.092, top = (a) => { const q = Math.abs(a); return q < .3 ? lerp(-.0695, -.0625, sm(.1, .3, q)) : q < .62 ? lerp(-.0625, -.036, sm(.3, .62, q)) : lerp(-.036, .012, sm(.62, 1.42, q)); };
      K.grid('hair', colour, 90, 30, (u, v) => {
        const a = lerp(-1.5, 1.5, u), q = Math.abs(a), y0 = top(a), y1 = J - .012 - len * Math.exp(-((a / .82) ** 2)) - .012 * Math.sin(a * 23 + seed) * (1 - q / 1.5), y = lerp(y0, y1, v ** .9);
        const p = K.skin(b, a, Math.max(y, J)), low = Math.max(0, J - y) / len, strand = Math.sin(a * 41 + 1.6 * Math.sin(y * 55 + seed) + seed) * .6 + Math.sin(a * 77 - y * 70) * .4, thick = .021 * sm(0, .3, v) * (1 - .45 * sm(1, 1.5, q)) + .0024 * strand * sm(.04, .2, v);
        const n = V(Math.sin(a), 0, Math.cos(a)); p.addScaledVector(n, thick + .0005); if (low > 0) { p.x *= broad * (1 - .74 * low ** 1.35); p.z = lerp(p.z, .078, low * .55) + .012 * Math.sin(low * 3); p.y = y; }
        return [K.onHead(sk, p), a * 3, v * 1.4, (.8 + .3 * strand) * (1 - .25 * sm(.7, 1.4, q))];
      });
      for (const s of [1, -1]) { const P = [[.003, -.0415], [.016, -.0445], [.029, -.053], [.037, -.068]].map(([x, y]) => { const p = K.skin(b, Math.asin(Math.min(1, x / .074)) * s, y); p.x = s * x; return K.onHead(sk, p.add(V(0, 0, .0035))); }); K.rod('hair', colour, P, (v, th) => (.0066 + .0008 * Math.sin(th * 5 + v * 9)) * (1 - .45 * v), 12, 12); }
    },
    // hair behind the ears down to `low` (in the head's frame), curled by `curl`
    mane(b, sk, colour, low, { curl = 0, up = .06, from = 1.38, out = .012 } = {}) {
      K.grid('hair', colour, 84, 26, (u, v) => { const a = lerp(from, TAU - from, u), y = lerp(up, low - .01 * Math.sin(a * 19), v), p = K.skin(b, a, Math.max(y, -.07)), st = Math.sin(a * 36 + 2 * Math.sin(y * 40)), c = curl * Math.sin(y * 150 + a * 5) * Math.sin(a * 11); p.addScaledVector(V(Math.sin(a), 0, Math.cos(a)), out + .012 * sm(.02, -.1, y) + .002 * st + c); p.y = y; return [K.onHead(sk, p), a * 3, v * 1.5, .8 + .24 * st + c * 12]; });
    },
    // a tall felt cap wound with a scarf: overlapping turns that climb round it, the cap showing on top
    turban(b, sk, { h = .2, scarf, cap, cloth = 'plain', turn = .03, tilt = -.1 }) {
      const base = .04, Q = new Quaternion().setFromAxisAngle(V(1, 0, 0), tilt), wrap = .79;
      const shape = (f) => (f < wrap ? 1.01 + .05 * Math.sin(f / wrap * 2.2) - .1 * f * f : .97 * Math.sqrt(Math.max(0, 1 - ((f - wrap) / (1 - wrap)) ** 2)));
      const at = (th, f, r) => { const p = V(Math.sin(th) * r, base + f * h, Math.cos(th) * r - .006); return K.onHead(sk, p.sub(V(0, base, 0)).applyQuaternion(Q).add(V(0, base, 0))); }, R = ell(.0935, .112, .112, 2.1);
      K.grid(cloth, scarf, 64, 64, (u, v) => { const th = u * TAU, f = v * wrap, q = f * h / turn + u + .62 * Math.sin(th + seed) + .3 * Math.sin(2 * th + seed * 2 + f * 5), g = q - Math.floor(q), pleat = .0012 * Math.sin(q * TAU * 3); return [at(th, f, R(th) * shape(f) + .0062 * Math.sin(Math.PI * g ** .4) + pleat - .012 * sm(.95, 1, v)), u * 4, f * h / TILE, .55 + .47 * sm(0, .24, g) - .12 * sm(.85, 1, g) + pleat * 45]; });
      K.grid('plain', cap, 40, 12, (u, v) => { const f = lerp(wrap - .03, 1, 1 - (1 - v) ** 2); return [at(u * TAU, f, R(u * TAU) * shape(f) * .97), u * 3, v, .9]; });
      K.grid('plain', cap, 40, 1, (u, v) => [at(u * TAU, 0, R(u * TAU) * (1 - .14 * v)), u, v, v ? .3 : .6]);
    },
    build(materials) { return [...bags].map(([name, B]) => { const g = new BufferGeometry(); for (const [k, a, n] of [['position', B.p, 3], ['normal', B.n, 3], ['uv', B.t, 2], ['color', B.c, 3]]) g.setAttribute(k, new Float32BufferAttribute(a, n)); g.setIndex(B.i); const m = new Mesh(g, materials(name)); m.name = `wax ${name}`; m.receiveShadow = true; return m; }); },
  };
  return K;
}
export { V, wave, front, TILE };

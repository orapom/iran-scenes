// A muqarnas hood: tier on tier of small niches between hanging feet (muqarnas-plan.js, muqarnas.js).
use super::facets::*; use crate::geo::*; use crate::layout::*; use crate::math::*;
#[derive(Clone)]
pub struct Hood { pub w: f64, pub d: f64, pub spring: f64, pub foot: f64, pub crown: f64, pub tiers: usize, pub cells: f64, pub halve: Vec<usize>, pub groups: f64, pub wall: Vec<V2> }
fn clamp(x: f64) -> f64 { x.max(0.0).min(1.0) }
fn smooth(a: f64, b: f64, x: f64) -> f64 { let t = clamp((x - a) / (b - a)); t * t * (3.0 - 2.0 * t) }
const LEAN: [[f64; 3]; 4] = [[0., 0., 0.55], [0.5, 0., 0.38], [0.8, 0.1, 0.24], [1., 0.3, 0.13]];
struct Tier { b: f64, d: f64, half: Option<(f64, f64, f64)>, r: f64, feet: Vec<f64>, cells: Vec<f64> }
impl Tier { fn backs(&self, c: f64) -> Vec<f64> { match self.half { Some((d0, pb, _)) => vec![c - self.r, c - d0 / 2.0 + pb, c + d0 / 2.0 - pb, c + self.r], None => vec![c - self.r, c + self.r] } } }

pub fn plan(h: &Hood) -> (Vec<Facet>, f64) {
    let n = h.tiers; let nf = n as f64; let hw = h.w / 2.0; let w: Vec<V2> = if h.wall.is_empty() { vec![[-hw, 0.], [-hw, h.d], [hw, h.d], [hw, 0.]] } else { h.wall.clone() };
    let mut wl = vec![0.0]; for i in 1..w.len() { wl.push(wl[i - 1] + hypot(w[i][0] - w[i - 1][0], w[i][1] - w[i - 1][1])); } let all = wl[wl.len() - 1]; for v in &mut wl { *v /= all; }
    let along = |s: f64| -> V2 { for i in 1..w.len() { if s <= wl[i] + 1e-9 { let t = (s - wl[i - 1]) / (wl[i] - wl[i - 1]); return [w[i - 1][0] + (w[i][0] - w[i - 1][0]) * t, w[i - 1][1] + (w[i][1] - w[i - 1][1]) * t]; } } w[w.len() - 1] };
    let cap = (h.crown - h.spring) * 0.13; let rise = (h.crown - cap - h.foot) / nf; let last = 0.78;
    let span = |y: f64| { let (mut lo, mut hi) = (0.0, hw); for _ in 0..26 { let m = (lo + hi) / 2.0; if head_y(m, h.w, h.spring, h.crown) > y { lo = m } else { hi = m } } lo };
    let yy = |k: f64| h.foot + k * rise; let drop = rise * 0.2; let tin = |k: f64| { let x = k / nf; last * (0.92 * x + 0.08 * x * x) };
    let tfr: Vec<f64> = (0..=n).map(|k| if k > 0 { let k = k as f64; tin(k).min(1.0 - span(yy(k - 1.0) - drop) / hw - 0.012).max(0.0) } else { 0.0 }).collect();
    let near = |s: f64| (0.5 + 0.5 * ((s * h.groups - 0.5) * 2.0 * PI).cos()).powf(1.6); let swell = |s: f64, k: f64| 0.05 * near(s) * smooth(0., 0.22, k / nf) * (1.0 - smooth(0.3, 1., k / nf)) * smooth(0., 0.12, s.min(1.0 - s));
    let fr = |k: f64| { let i = k.floor(); let q = k - i; let i = i as usize; if q != 0.0 { tfr[i] + (tfr[i + 1] - tfr[i]) * q } else { tfr[i] } }; let tt = |s: f64, k: f64| fr(k) + (tin(k) - fr(k)) * smooth(0., 0.2, s.min(1.0 - s)) + swell(s, k);
    let pt = |s0: f64, k: f64, y: f64, ao: f64| -> Pt { let s = clamp(s0); let t = tt(s, k); let b = along(s); let a = PI * (1.0 - s); let q = (t * 1.25).min(1.0); let c = [hw * a.cos(), h.d * a.sin()]; let u = (b[0] + (c[0] - b[0]) * q) * (1.0 - t); let sg = if u > 0.0 { 1.0 } else if u < 0.0 { -1.0 } else { 0.0 };
        Pt { p: [if t < 0.004 && u.abs() > hw - 0.01 { sg * (hw + 0.02) } else { u }, y, if s <= 0.0 || s >= 1.0 { 0.0 } else { (b[1] + (c[1] - b[1]) * q) * (1.0 - t) }], s: s0, ao } };
    let mut facets: Vec<Facet> = vec![]; let mut add = |kind: Kind, seed: f64, p: Vec<Pt>, tris: Vec<[Pt; 3]>, ed: Vec<[V3; 2]>| { if p.iter().all(|q| q.s <= 1e-6) || p.iter().all(|q| q.s >= 1.0 - 1e-6) { return; } facets.push(Facet { kind, seed, p, tris, ed, r: 0.0 }); };
    let mid = |a: &Pt, b: &Pt| Pt { p: std::array::from_fn(|i| (a.p[i] + b.p[i]) / 2.0), s: (a.s + b.s) / 2.0, ao: (a.ao + b.ao) / 2.0 };
    let mut tiers: Vec<Tier> = vec![]; let mut dd = 1.0 / h.cells;
    for k in 0..=n {
        let kf = k as f64; let half = k > 0 && h.halve.contains(&k); let d0 = dd; if half { dd *= 2.0; } let pb = tiers.last().map(|t| t.b);
        let even = k % 2 == 0; let m = (1.0 / dd + 0.5).floor() as usize; let b = dd * if half { 0.17 } else { 0.21 }; let r = if half { d0 * 0.5 + pb.unwrap() } else { pb.unwrap_or(dd * 0.21) }; let seed = |i: usize| kf * 37.0 + i as f64; let d = drop;
        let me = Tier { b, d: dd, half: half.then(|| (d0, pb.unwrap(), 0.0)), r, feet: (0..if even { m + 1 } else { m }).map(|i| (i as f64 + if even { 0.0 } else { 0.5 }) * dd).collect(), cells: (0..if even { m } else { m + 1 }).map(|i| (i as f64 + if even { 0.5 } else { 0.0 }) * dd).collect() };
        let down = |c: f64| yy(kf) - d * if k > 0 && kf < nf * 0.6 { 1.0 + 1.4 * near(c) } else { 1.0 };
        let backs = |c: f64| -> Vec<Pt> { tiers.last().unwrap().backs(c).iter().map(|&s| pt(s, kf - 1.0 + LEAN[3][1], yy(kf) + d * 0.9, 0.13)).collect() };
        if k < n {
            let yb = yy(kf); let yt = yy(kf + 1.0) + drop * 0.9; let nic = |s: f64, q: [f64; 3]| pt(s, kf + q[1], yb + (yt - yb) * q[0], q[2]); let toe = |s: f64, c: f64| pt(s, kf + 1.0, down(c), 1.0); let top = |s: f64| pt(s, kf + 1.0, yy(kf + 1.0), 0.8);
            for (i, &c) in me.feet.iter().enumerate() {
                add(Kind::Wall, seed(i), vec![toe(c - b, c), toe(c + b, c), top(c + b), top(c - b)], vec![], vec![]);
                for e in [-1.0, 1.0] { let (a, bb) = (toe(c + e * b, c), top(c + e * b)); let l = LEAN.map(|q| nic(c + e * (dd / 2.0 - r), q)); add(Kind::Wall, seed(i) + 9.0 + e, vec![a, bb, l[3], l[2], l[1], l[0]], vec![[a, l[0], l[1]], [a, l[1], bb], [bb, l[1], l[2]], [bb, l[2], l[3]]], vec![[l[0].p, a.p], [a.p, bb.p], [bb.p, l[3].p], [l[0].p, l[1].p]]); }
            }
            for (i, &c) in me.cells.iter().enumerate() { let s = me.backs(c); for j in 0..s.len() - 1 { let p = LEAN.map(|q| nic(s[j], q)); let q = LEAN.map(|v| nic(s[j + 1], v)); let mut tr = vec![]; for m in 0..3 { tr.push([p[m], q[m], q[m + 1]]); tr.push([p[m], q[m + 1], p[m + 1]]); } add(Kind::Wall, seed(i) + 5.0 + j as f64, vec![p[0], q[0], q[3], p[3]], tr, vec![]); } }
            for (i, &c) in me.feet.iter().enumerate() {
                let (f0, f1, e) = (toe(c - b, c), toe(c + b, c), dd / 2.0 - r); let side = |s: f64| pt(s, kf, yy(kf), if pb.is_some() { 0.5 } else { 0.42 }); let (s0, s1) = (side(c - e), side(c + e));
                if pb.is_none() { add(Kind::Star, seed(i) + 3.0, vec![s0, s1, f1, f0], vec![], vec![]); let cs: Vec<Pt> = wl.iter().enumerate().filter(|(_, &s)| s > c - e + 1e-4 && s < c + e - 1e-4 && s > 0.0 && s < 1.0).map(|(j, &s)| Pt { p: [w[j][0], yy(0.0), w[j][1]], s, ao: 0.4 }).collect(); if !cs.is_empty() { let mut p = vec![s0]; p.extend(cs); p.push(s1); add(Kind::Plain, i as f64, p, vec![], vec![]); } continue; }
                let bk = backs(c); let (b0, b1) = (bk[0], bk[bk.len() - 1]); if bk.len() > 2 { add(Kind::Plain, i as f64, bk, vec![], vec![]); }
                let p = [b0, b1, s1, f1, f0, s0]; let m: Vec<Pt> = (0..6).map(|j| mid(&p[j], &p[(j + 1) % 6])).collect(); add(Kind::Star, seed(i) + 3.0, m.clone(), vec![], vec![[m[1].p, m[2].p], [m[2].p, m[3].p], [m[4].p, m[5].p], [m[5].p, m[0].p]]);
                for j in 0..6 { add(Kind::Kite, seed(i) + 11.0 + j as f64, vec![m[(j + 5) % 6], p[j], m[j]], vec![], vec![]); }
            }
            if half { let pbb = pb.unwrap(); for (i, &c) in me.cells.iter().enumerate() { let mut q = backs(c); q.push(pt(c + d0 / 2.0 - pbb, kf, yy(kf), 0.6)); q.push(pt(c - d0 / 2.0 + pbb, kf, yy(kf), 0.6)); add(Kind::Kite, seed(i) + 21.0, q, vec![], vec![]); } }
        } else { let pre = tiers.last().unwrap(); let e = pre.d / 2.0 - pre.b; for (i, &c) in pre.cells.iter().enumerate() { let mut q = backs(c); q.push(pt(c + e, kf, yy(kf), 0.7)); q.push(pt(c - e, kf, yy(kf), 0.7)); add(Kind::Kite, seed(i) + 21.0, q, vec![], vec![]); } }
        tiers.push(me);
    }
    let l = &tiers[n - 1]; let mut ss: Vec<f64> = vec![]; for c in &l.feet { for s in [clamp(c - l.b), clamp(c + l.b)] { if !ss.contains(&s) { ss.push(s); } } } ss.sort_by(|a, b| a.partial_cmp(b).unwrap());
    let ring: Vec<Pt> = ss.iter().map(|&s| pt(s, nf, yy(nf), 1.0)).collect(); let (m, top, nr) = (ring.len() - 1, h.crown + 0.03, 5); let q = |i: usize, j: usize| { let e = i as f64 / nr as f64; let p = ring[j].p; Pt { p: [p[0] * e, yy(nf) + (top - yy(nf)) * (1.0 - e.powf(1.25)), p[2] * e], s: 0.5, ao: 1.0 } };
    let mut tris = vec![]; for i in 0..nr { for j in 0..m { if i > 0 { tris.push([q(i, j), q(i + 1, j), q(i + 1, j + 1)]); } tris.push([q(i, j), q(i + 1, j + 1), q(i, j + 1)]); } }
    let r = ring.iter().map(|p| hypot(p.p[0], p.p[2])).fold(0.0, f64::max); facets.push(Facet { kind: Kind::Cap, seed: 0.0, p: ring, tris, ed: vec![], r }); (facets, yy(nf))
}
pub fn hood(h: &Hood) -> Geo { let (f, top) = plan(h); geo(&f, |f| if f.kind == Kind::Wall { [0.0, f.p[0].p[1], 0.0] } else { [0.0, -50.0, 0.0] }, [0.0, top, 0.0]) }
pub fn mihrab() -> Geo { hood(&Hood { w: 1.24, d: 0.62, spring: 1.95, foot: 1.95, crown: 2.7, tiers: 5, cells: 8.0, halve: vec![], groups: 2.0, wall: vec![] }) }

// The rugs, one in each bay of each aisle, the runners along the rows, and the soft shadow at their edges and round the columns (rugs.js).
use crate::geo::*; use crate::layout::*; use crate::math::*; use crate::scene::*;
fn rnd(k: f64) -> f64 { let v = (k * 127.1 + 3.7).sin() * 43758.5453; v - v.floor() }
const THICK: f64 = 0.013;
fn sheet(wid: f64, len: f64, seed: f64) -> (Geo, Vec<V2>) {
    let (nx, nz) = (8usize, 12usize); let pt = |i: usize, j: usize| -> V2 { let (u, v) = (i as f64 / nx as f64 - 0.5, j as f64 / nz as f64 - 0.5); let (x, z) = (u * wid, v * len); [x + 0.004 * (z * 1.6 + seed).sin() * u.abs() * 2.0, z + 0.005 * (x * 1.9 + seed * 1.7).sin() * v.abs() * 2.0] };
    let mut g = Geo::default(); let uv = |i: usize, j: usize| [(i as f64 / nx as f64) as f32, (1.0 - j as f64 / nz as f64) as f32]; let id = |i: usize, j: usize| (j * (nx + 1) + i) as u32;
    let p3 = |g: &mut Geo, p: V2, y: f64| g.pos.extend([p[0] as f32, y as f32, p[1] as f32]);
    for j in 0..=nz { for i in 0..=nx { p3(&mut g, pt(i, j), THICK); g.uv.extend(uv(i, j)); } }
    for j in 0..nz { for i in 0..nx { g.idx.extend([id(i, j), id(i, j + 1), id(i + 1, j), id(i + 1, j), id(i, j + 1), id(i + 1, j + 1)]); } }
    let mut e: Vec<(usize, usize)> = vec![]; e.extend((0..nx).map(|i| (i, 0))); e.extend((0..nz).map(|j| (nx, j))); e.extend((1..=nx).rev().map(|i| (i, nz))); e.extend((1..=nz).rev().map(|j| (0, j)));
    for k in 0..e.len() { let (a, c) = (e[k], e[(k + 1) % e.len()]); let (p, q) = (pt(a.0, a.1), pt(c.0, c.1)); let b = g.count() as u32; let low = |p: V2| [p[0] * 1.0015, p[1] * 1.0015]; p3(&mut g, p, THICK); p3(&mut g, q, THICK); p3(&mut g, low(p), 0.0); p3(&mut g, low(q), 0.0); for u in [a, c, a, c] { g.uv.extend(uv(u.0, u.1)); } g.idx.extend([b, b + 1, b + 2, b + 2, b + 1, b + 3]); }
    (g.face_normals(), e.iter().map(|&(i, j)| pt(i, j)).collect())
}
pub fn build(s: &mut Scene) {
    let mut sh = Geo::default(); let r = ROWS;
    let strip = |sh: &mut Geo, pts: &[V2], off: &[V2], y: f64, k: f64| { let n = pts.len(); for i in 0..n { let (p, q, a, b) = (pts[i], pts[(i + 1) % n], off[i], off[(i + 1) % n]); for v in [p, a, q, q, a, b] { sh.pos.extend([v[0] as f32, y as f32, v[1] as f32]); } for v in [k, 0.0, k, k, 0.0, 0.0] { sh.col4.extend([0.02, 0.012, 0.012, v as f32]); } } };
    let lay = |s: &mut Scene, sh: &mut Geo, wid: f64, len: f64, seed: f64, mat: usize, at: V3, rot: f64, name| {
        let (g, edge) = sheet(wid, len, seed); s.add(name, g, mat).place = M4::rot_y(rot).at(at[0], at[1], at[2]); let m = M4::rot_y(rot).at(at[0], 0.0, at[2]); let sg = |v: f64| if v > 0.0 { 1.0 } else if v < 0.0 { -1.0 } else { 0.0 };
        let to = |k: f64| -> Vec<V2> { edge.iter().map(|p| { let v = m.point([p[0] + sg(p[0]) * k * if p[0].abs() > wid * 0.47 { 1.0 } else { 0.0 }, 0.0, p[1] + sg(p[1]) * k * if p[1].abs() > len * 0.47 { 1.0 } else { 0.0 }]); [v[0], v[2]] }).collect() }; strip(sh, &to(0.0), &to(0.045), at[1] + 0.002, 0.62);
    };
    let mk = |s: &mut Scene, map: Sheet, wear: f64, tint: V3| { let mut m = Mat::new(Prog::Rug).rough(0.95).map(map); m.wear = wear; m.tint = tint; s.mat(m) };
    for (j, (zc, wid, order)) in [(-(WALL_Y + r) / 2.0 - 0.12, 2.94, [1, 0, 2, 5, 0, 4, 6]), (0.0, 3.06, [2, 0, 3, 0, 5, 1, 4]), ((WALL_Y + r) / 2.0 + 0.14, 3.0, [4, 6, 1, 2, 0, 3, 5])].into_iter().enumerate() { for (i, &x) in bay_x().iter().enumerate() {
        let n = j * 7 + i + 1; let k = n as f64; let (a, b, d) = (rnd(k), rnd(k + 40.0), rnd(k + 80.0)); let q = 0.9 + 0.2 * d; let m = mk(s, Sheet::of(Sheet::Rug0 as usize + order[i]), 0.15 + 0.5 * rnd(k + 120.0), [(0.94 + 0.12 * a) * q, (0.9 + 0.12 * b) * q, (0.9 + 0.12 * d) * q]);
        lay(s, &mut sh, wid - b * 0.2, 3.78 + a * 0.5, k, m, [x + (b - 0.5) * 0.16, 0.004 + 0.007 * (n % 3) as f64, zc + (d - 0.5) * 0.1], PI / 2.0 + if n % 2 == 1 { PI } else { 0.0 } + (a - 0.5) * 0.06, "rug");
    } }
    let run: Vec<usize> = (0..3).map(|k| mk(s, Sheet::Runner, 0.3 + 0.3 * k as f64, [[1.0, 0.92, 1.06][k], [1.0, 0.86, 1.0][k], [1.0, 0.9, 0.95][k]])).collect(); let mut stops = vec![-END_X - 0.25]; stops.extend(col_x()); stops.push(END_X + 0.25);
    for (zi, z) in [-r, r].into_iter().enumerate() { for i in 0..stops.len() - 1 { let k = (zi * 9 + i + 60) as f64; let (a, b) = (rnd(k), rnd(k + 5.0)); lay(s, &mut sh, 0.96, (stops[i + 1] - stops[i] - 0.98).min(3.05) - 0.1 * a, k, run[(i + zi) % 3], [(stops[i] + stops[i + 1]) / 2.0 + (a - 0.5) * 0.22, 0.026, z + (b - 0.5) * 0.1], PI / 2.0 + (b - 0.5) * 0.05, "runner"); } }
    for x in col_x() { for z in [-r, r] { let ring = |q: f64| -> Vec<V2> { (0..24).map(|k| { let a = -(k as f64) / 24.0 * PI * 2.0; [a.cos() * q + x, a.sin() * q + z] }).collect() }; strip(&mut sh, &ring(0.25), &ring(0.44), 0.0065, 0.75); strip(&mut sh, &ring(0.25), &ring(0.75), 0.042, 0.3); } }
    let mut m = Mat::new(Prog::RugShade).two(); m.blend = Blend::Over; let m = s.mat(m); s.add("rug-shadows", sh, m);
}

// The few furnishings: two bookcases, chairs, book stands (hall-furnishings.js).
use crate::geo::*; use crate::layout::*; use crate::math::*; use crate::scene::*;
pub fn build(s: &mut Scene) {
    let w = WALL_Y; let mut wood: Vec<Geo> = vec![]; let mut cloth: Vec<(u32, Vec<Geo>)> = vec![]; let put = |g: Geo, x: f64, z: f64, a: f64| g.apply(&M4::rot_y(a).at(x, 0.0, z));
    for x in [10.1, 11.5] {
        wood.extend([block(1.2, 0.05, 0.32, x, 1.08, w - 0.22), block(1.2, 0.05, 0.32, x, 0.06, w - 0.22), block(1.2, 0.04, 0.3, x, 0.56, w - 0.22), block(0.04, 1.1, 0.32, x - 0.6, 0.0, w - 0.22), block(0.04, 1.1, 0.32, x + 0.6, 0.0, w - 0.22), block(1.2, 1.1, 0.02, x, 0.0, w - 0.07)]);
        for y in [0.11, 0.6] { for k in 0..22usize { let h = 0.24 + ((k * 7) % 5) as f64 * 0.025; let c = [0x1f4a34, 0x6d1a22, 0x1f2f5a, 0x8a6a30][(k * 3 + (y > 0.3) as usize) % 4]; let g = block(0.042, h, 0.2, x - 0.53 + k as f64 * 0.05, y, w - 0.24); match cloth.iter_mut().find(|q| q.0 == c) { Some(q) => q.1.push(g), None => cloth.push((c, vec![g])) } } }
    }
    for k in 0..4 { let (a, x, z) = (PI + 0.1 * (k % 2) as f64, 5.6 + k as f64 * 0.62, w - 0.55); let mut c = vec![block(0.42, 0.03, 0.42, 0.0, 0.44, 0.0), block(0.42, 0.1, 0.025, 0.0, 0.8, -0.2), block(0.42, 0.06, 0.025, 0.0, 0.64, -0.2)]; for (i, j) in [(-1.0, -1.0), (1.0, -1.0), (-1.0, 1.0), (1.0, 1.0)] { c.push(block(0.035, if j < 0.0 { 0.92 } else { 0.44 }, 0.035, i * 0.19, 0.0, j * 0.19)); } wood.extend(c.into_iter().map(|q| put(q, x, z, a))); }
    for (x, z, a) in [(11.8, -1.1, 0.2), (11.6, 1.2, -0.3), (9.4, 0.4, 0.1)] { for q in [-1.0, 1.0] { wood.push(put(block(0.24, 0.34, 0.015, 0.0, -0.17, 0.0).turn_x(q * 0.62).shift(0.0, 0.16, 0.0), x, z, a - PI / 2.0)); } }
    let one = |l: Vec<Geo>| Geo::merge(l.into_iter().map(|g| g.flat().no_uv()).collect()); let m = s.mat(Mat::new(Prog::Wood).rough(0.7).map(Sheet::Wood)); s.add("wood", one(wood), m).cast = true;
    for (c, l) in cloth { let m = s.mat(Mat::new(Prog::Cloth).rough(0.8).color(hex(c)).map(Sheet::Stone)); s.add("cloth", one(l), m).cast = true; }
}

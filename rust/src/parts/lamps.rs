// The copper dish lamps, one in each bay of both side aisles (lamps.js).
use super::light::{lamps, LAMP_Y}; use crate::geo::*; use crate::layout::*; use crate::math::*; use crate::scene::*;
const DISH: [V2; 16] = [[0., -0.115], [0.05, -0.112], [0.085, -0.095], [0.1, -0.082], [0.2, -0.078], [0.21, -0.068], [0.31, -0.06], [0.345, -0.04], [0.36, -0.012], [0.362, 0.045], [0.378, 0.055], [0.386, 0.066], [0.37, 0.07], [0.35, 0.05], [0.33, -0.02], [0., -0.05]];
pub fn build(s: &mut Scene) {
    let top = CROWN_S - LAMP_Y - 0.02; let mut p = vec![lathe(&DISH, 40)]; let mut g = vec![]; for y in [-0.006, 0.04] { p.push(torus(0.364, 0.006, 5, 40).turn_x(PI / 2.0).shift(0.0, y, 0.0)); }
    for (r, n, q) in [(0.155, 18, 0.0085), (0.262, 30, 0.0085)] { for k in 0..n { let a = k as f64 / n as f64 * PI * 2.0; p.push(sphere(q, 5, 4).shift(a.cos() * r, if r < 0.2 { -0.08 } else { -0.066 }, a.sin() * r)); } }
    for k in 0..4 { let a = k as f64 / 4.0 * PI * 2.0 + 0.4; let (f, t) = ([a.cos() * 0.36, 0.06, a.sin() * 0.36], [a.cos() * 0.02, top, a.sin() * 0.02]); p.push(cylinder(0.0042, 0.0042, len(sub(f, t)), 5).turn_x(PI / 2.0).apply(&M4::look_at(t, f, [1., 0., 0.])).shift((f[0] + t[0]) / 2.0, (f[1] + t[1]) / 2.0, (f[2] + t[2]) / 2.0)); }
    p.push(cylinder(0.03, 0.045, 0.05, 10).shift(0.0, top, 0.0)); g.push(circle(0.32, 24).turn_x(-PI / 2.0).shift(0.0, -0.015, 0.0)); g.push(sphere(0.085, 14, 10).scale(1.0, 0.8, 1.0).shift(0.0, 0.06, 0.0)); p.push(cylinder(0.05, 0.07, 0.07, 10).shift(0.0, -0.02, 0.0));
    for k in 0..36 { let a = k as f64 / 36.0 * PI * 2.0; g.push(circle(if k % 3 != 0 { 0.0055 } else { 0.011 }, 6).turn_y(PI / 2.0 - a).shift(a.cos() * 0.3645, 0.017, a.sin() * 0.3645)); }
    let mut c = Mat::new(Prog::Copper).rough(0.38).color(hex(0x7a3f26)); c.metal = 0.55; let c = s.mat(c); let w = s.mat(Mat::new(Prog::Glow)); let one = |l: Vec<Geo>| Geo::merge(l.into_iter().map(|x| x.flat().no_uv()).collect()); let at: Vec<M4> = lamps().iter().map(|l| M4::move_to(l[0], l[1], l[2])).collect();
    let m = s.add("lamp-copper", one(p), c); m.many = at.clone(); m.cast = true; s.add("lamp-glass", one(g), w).many = at;
}

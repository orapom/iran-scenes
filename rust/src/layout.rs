// The plan's numbers (src/scenes/nasir-al-mulk/layout.js) and the pointed arch of Qajar Shiraz (arch-profile.js); metres, +x toward the qibla, -z into the court, y up.
use crate::math::*;
pub const BAYS: usize = 7; pub const PITCH: f64 = 4.1; pub const ROWS: f64 = 2.05; pub const WALL_Y: f64 = 5.7; pub const END_X: f64 = 14.35; pub const IMP: f64 = 0.74; pub const T_WALL: f64 = 1.6; pub const CROWN_S: f64 = 5.14;
pub const WIN_W: f64 = 3.06; pub const WIN_SPRING: f64 = 2.72; pub const WIN_CROWN: f64 = 4.3; pub const RECESS_W: f64 = 3.03; pub const WIN_Y: f64 = WALL_Y + 1.12;
pub const M_FRAME: f64 = 0.075; pub const LEAF_Y0: f64 = 0.6; pub const LEAF_Y1: f64 = 1.9; pub const LEAF_SHARE: f64 = 0.655; pub const RAILS: [[f64; 2]; 2] = [[1.98, 2.08], [2.5, 2.6]];
pub fn bay_x() -> [f64; BAYS] { std::array::from_fn(|i| (i as f64 + 0.5 - BAYS as f64 / 2.0) * PITCH) }
pub fn col_x() -> [f64; BAYS - 1] { std::array::from_fn(|i| (i as f64 + 1.0 - BAYS as f64 / 2.0) * PITCH) }

pub fn head_pts(w: f64, spring: f64, crown: f64, n: usize) -> Vec<V2> {
    let hw = w / 2.0; let h = (crown - spring).max(0.35 * hw); let r = (0.66 * hw).min(h * 0.9); let cx = -hw + r; let dx = -cx; let d = hypot(dx, h); let t_t = h.atan2(dx) + (r / d).min(1.0).acos();
    let (tx, ty) = (cx + r * t_t.cos(), r * t_t.sin()); let la = r * (PI - t_t); let lf = hypot(tx, h - ty); let na = ((n as f64 * la / (la + lf)) + 0.5).floor().max(3.0) as usize; let nf = (n as i64 - na as i64).max(2) as usize;
    let mut l: Vec<V2> = vec![]; for i in 0..na { let t = PI - (PI - t_t) * i as f64 / na as f64; l.push([cx + r * t.cos(), spring + r * t.sin()]); }
    let (nx, ny) = (-(h - ty) / lf, tx / lf); for i in 0..nf { let t = i as f64 / nf as f64; let b = 0.075 * lf * (PI * t).sin() * (1.0 - t * 0.3); l.push([tx + (0.0 - tx) * t - nx * b, spring + ty + (h - ty) * t - ny * b]); }
    let right: Vec<V2> = l.iter().rev().map(|p| [-p[0], p[1]]).collect(); l.push([0.0, spring + h]); l.extend(right); l
}
pub fn arch_pts(w: f64, spring: f64, crown: f64, y0: f64, n: usize) -> Vec<V2> { let mut p = vec![[-w / 2.0, y0]]; p.extend(head_pts(w, spring, crown, n)); p.push([w / 2.0, y0]); p }
pub fn head_y(u: f64, w: f64, spring: f64, crown: f64) -> f64 {
    let p = head_pts(w, spring, crown, 24); let a = u.abs();
    for i in 1..25 { let ([u0, y0], [u1, y1]) = (p[i - 1], p[i]); if -a >= u0 && -a <= u1 { return if u1 == u0 { y0.max(y1) } else { y0 + (y1 - y0) * (-a - u0) / (u1 - u0) }; } }
    if a > w / 2.0 { spring } else { crown }
}

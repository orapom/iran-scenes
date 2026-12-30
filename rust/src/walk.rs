// Walking and flying through the hall: walls, columns, shut windows, furniture stand in the way; the doorway of the middle window is open, but the court is not there yet.
use crate::layout::*; use crate::math::*;
pub struct Walk { pub at: V3, pub yaw: f64, pub pitch: f64, pub fly: bool, v: V3 }
const R: f64 = 0.35;   // half a visitor's width and a hand's breadth
// where one may stand, on the floor plan: moved out of whatever is in the way
fn free(p: &mut V3, fly: bool) {
    let mid = p[0].abs() < WIN_W / 2.0 - R && p[2] < -WALL_Y; let bay = (p[0] / PITCH + 0.5).floor() * PITCH; let recess = (p[0] - bay).abs() < RECESS_W / 2.0 - R && bay.abs() < END_X;
    p[0] = p[0].clamp(-END_X + R, END_X - R); let front = if recess || mid { -WIN_Y + R } else { -WALL_Y + R }; if p[2] < front { p[2] = front; } p[2] = p[2].min(WALL_Y - R);
    if !fly || p[1] < 2.9 { for x in col_x() { for z in [-ROWS, ROWS] { let (dx, dz) = (p[0] - x, p[2] - z); let d = hypot(dx, dz); let r = 0.27 + R; if d < r && d > 1e-6 { p[0] = x + dx / d * r; p[2] = z + dz / d * r; } } }
        for (x0, x1, z0, z1) in [(9.5, 12.1, WALL_Y - 0.4, WALL_Y), (5.35, 7.7, WALL_Y - 0.8, WALL_Y), (11.6, 12.0, -1.25, -0.95), (11.4, 11.8, 1.05, 1.35), (9.2, 9.6, 0.25, 0.55)] { let (a, b, c, d) = (x0 - R, x1 + R, z0 - R, z1 + R); if p[0] > a && p[0] < b && p[2] > c && p[2] < d { let q = [p[0] - a, b - p[0], p[2] - c, if z1 >= WALL_Y { 1e9 } else { d - p[2] }]; let k = (0..4).min_by(|&i, &j| q[i].partial_cmp(&q[j]).unwrap()).unwrap(); match k { 0 => p[0] = a, 1 => p[0] = b, 2 => p[2] = c, _ => p[2] = d } } } }
}
impl Walk {
    pub fn new() -> Walk { Walk { at: [-8.6, 1.6, 4.6], yaw: 0.0, pitch: 0.0, fly: false, v: [0.0; 3] } }
    pub fn dir(&self) -> V3 { let c = self.pitch.cos(); [-self.yaw.sin() * c, self.pitch.sin(), -self.yaw.cos() * c] }
    // ahead, aside, up: -1 to 1; turn, tilt: radians since the last picture
    pub fn step(&mut self, dt: f64, ahead: f64, aside: f64, up: f64, fast: bool, turn: f64, tilt: f64) {
        self.yaw += turn; self.pitch = (self.pitch + tilt).clamp(-1.45, 1.45); let (s, c) = self.yaw.sin_cos(); let pace = if self.fly { 3.2 } else { 1.7 } * if fast { 2.2 } else { 1.0 }; let mut want = [(-s * ahead + c * aside) * pace, 0.0, (-c * ahead - s * aside) * pace];
        if self.fly { let k = self.pitch.cos(); want = [(-s * k * ahead + c * aside) * pace, (self.pitch.sin() * ahead + up) * pace, (-c * k * ahead - s * aside) * pace]; } let k = 1.0 - (-dt * 9.0).exp(); for i in 0..3 { self.v[i] += (want[i] - self.v[i]) * k; }
        let n = (len(self.v) * dt / 0.12).ceil().max(1.0) as usize; for _ in 0..n { for i in 0..3 { self.at[i] += self.v[i] * dt / n as f64; } free(&mut self.at, self.fly); } if self.fly { self.at[1] = self.at[1].clamp(0.4, 4.6); } else { self.at[1] += (1.6 - self.at[1]) * (1.0 - (-dt * 6.0).exp()); }
    }
}

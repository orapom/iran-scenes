// Walking and flying through a place. What one may stand on and what is in the way is the grid explore mode reads out of the live scene (src/explore.js), made beforehand (tools/cook/floors.mjs) and unpacked here as src/explore-ready.js does.
use crate::math::*;
pub struct Floor { nx: i32, nz: i32, cell: f64, x0: f64, z0: f64, h: Vec<f32>, shut: Vec<u8> }
const NONE: i32 = -0x40000000; const R: f64 = 0.35; const STEP: f64 = 0.5; const EYE: f64 = 1.6;
impl Floor {
    pub fn read(b: &[u8]) -> Floor {
        let u = |i: usize| u32::from_le_bytes(b[i..i + 4].try_into().unwrap()); let d = |i: usize| f64::from_le_bytes(b[i..i + 8].try_into().unwrap()); let (nx, nz) = (u(0) as usize, u(4) as usize); let (cell, x0, z0) = (d(8), d(16), d(24)); let b = &b[32..]; let q = |i: usize| u32::from_le_bytes(b[i..i + 4].try_into().unwrap()) as usize; let (a, f) = (q(0), q(4)); let n = nx * nz; let mut p = 8;
        let mut get = |p: &mut usize| { let (mut v, mut s) = (0i64, 0); loop { let c = b[*p]; *p += 1; v |= ((c & 127) as i64) << s; s += 7; if c < 128 { return v; } } }; let mut shut = vec![0u8; n]; let mut k = 0; while p < 8 + a { let r = get(&mut p); let (w, m) = ((r % 4) as u8, (r / 4) as usize); if w > 0 { shut[k..k + m].fill(w); } k += m; }
        p = 8 + a; let mut s = 8 + a + f; let mut h = vec![f32::NAN; n]; let mut up = vec![NONE; nx]; let mut last = 0i32; let mut q = 0;
        for _ in 0..nz { let (mut l, mut dg) = (NONE, NONE); for i in 0..nx { let u = up[i]; let c = b[s]; s += 1; let mut v = NONE; if c != 255 { let mut e = if l == NONE { u } else if u == NONE || dg == NONE { l } else { let (m, x) = (l.min(u), l.max(u)); if dg >= x { m } else if dg <= m { x } else { l + u - dg } }; if e == NONE { e = last; } let z = if c == 254 { get(&mut p) as i32 } else { c as i32 }; v = if z & 1 == 1 { e - (z + 1) / 2 } else { e + z / 2 }; last = v; h[q] = v as f32 / 100.0; } q += 1; l = v; dg = u; up[i] = v; } }
        Floor { nx: nx as i32, nz: nz as i32, cell, x0, z0, h, shut }
    }
    fn at(&self, x: f64, z: f64) -> Option<usize> { let (i, j) = (((x - self.x0) / self.cell).floor() as i32, ((z - self.z0) / self.cell).floor() as i32); if i < 0 || j < 0 || i >= self.nx || j >= self.nz { None } else { Some((j * self.nx + i) as usize) } }
    pub fn height(&self, x: f64, z: f64) -> Option<f64> { let h = self.h[self.at(x, z)?] as f64; if h.is_nan() { None } else { Some(h) } }
    // may a body stand at (x, z), coming from this height? (explore.js, free())
    pub fn free(&self, x: f64, z: f64, from: f64) -> bool { for k in -1..8 { let (sx, sz) = if k < 0 { (x, z) } else { let a = k as f64 * PI / 4.0; (x + a.cos() * R, z + a.sin() * R) }; let Some(q) = self.at(sx, sz) else { return false }; if self.shut[q] != 0 { return false; } let h = self.h[q] as f64; if h.is_nan() || (h - from).abs() > STEP + if k < 0 { 0.0 } else { R * 0.6 } { return false; } } true }
}
pub struct Walk { pub at: V3, pub yaw: f64, pub pitch: f64, pub fly: bool, v: V3, ground: f64, pub floor: Option<Floor> }
impl Walk {
    pub fn new() -> Walk { Walk { at: [0.0; 3], yaw: 0.0, pitch: 0.0, fly: false, v: [0.0; 3], ground: 0.0, floor: None } }
    pub fn from(&mut self, at: V3, yaw: f64, pitch: f64, fly: bool) { self.at = at; self.yaw = yaw; self.pitch = pitch; self.fly = fly; self.v = [0.0; 3]; self.ground = self.floor.as_ref().and_then(|f| f.height(at[0], at[2])).unwrap_or(0.0); }
    pub fn dir(&self) -> V3 { let c = self.pitch.cos(); [-self.yaw.sin() * c, self.pitch.sin(), -self.yaw.cos() * c] }
    pub fn step(&mut self, dt: f64, ahead: f64, aside: f64, up: f64, fast: bool, turn: f64, tilt: f64) {
        self.yaw += turn; self.pitch = (self.pitch + tilt).clamp(-1.45, 1.45); let (s, c) = self.yaw.sin_cos(); let high = (self.at[1] / 12.0).clamp(1.0, 6.0); let pace = if self.fly { 7.0 * high } else { 1.7 } * if fast { 2.4 } else { 1.0 }; let k = if self.fly { self.pitch.cos() } else { 1.0 };
        let want = [(-s * k * ahead + c * aside) * pace, if self.fly { (self.pitch.sin() * ahead + up) * pace } else { 0.0 }, (-c * k * ahead - s * aside) * pace]; let e = 1.0 - (-dt * 9.0).exp(); for i in 0..3 { self.v[i] += (want[i] - self.v[i]) * e; }
        let n = (len(self.v) * dt / 0.12).ceil().max(1.0) as i32; for _ in 0..n { let d = mul(self.v, dt / n as f64); self.go(d); }
        self.at[1] = if self.fly { self.at[1].clamp(1.0, 180.0) } else { self.at[1] + (self.ground + EYE - self.at[1]) * (1.0 - (-dt * 6.0).exp()) }; self.at[0] = self.at[0].clamp(-266.0, 258.0); self.at[2] = self.at[2].clamp(-398.0, 224.0);
    }
    // one short step: straight on, or along whatever stands in the way
    fn go(&mut self, d: V3) {
        let Some(f) = &self.floor else { for i in 0..3 { self.at[i] += d[i]; } return }; let [x, _, z] = self.at; if self.fly { for i in 0..3 { self.at[i] += d[i]; } return; }
        let stuck = !f.free(x, z, self.ground); for (a, b) in [(d[0], d[2]), (d[0], 0.0), (0.0, d[2])] { if (a != 0.0 || b != 0.0) && (stuck || f.free(x + a, z + b, self.ground)) { self.at[0] += a; self.at[2] += b; if let Some(h) = f.height(self.at[0], self.at[2]) { self.ground = h; } return; } }
    }
}

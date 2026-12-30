// src/noise.js: value noise on a lattice that wraps, and sums of it, to the last bit (the lattice in 32 bits, the arithmetic in 64).
use crate::math::Rng;
pub struct Noise { p: i32, v: Vec<f32> }
impl Noise {
    pub fn new(seed: i32, p: i32) -> Noise { let mut r = Rng::new(seed); Noise { p, v: (0..p * p).map(|_| r.r() as f32).collect() } }
    #[inline(always)] pub fn at(&self, x: f64, y: f64) -> f64 {
        let (xi, yi) = (x.floor(), y.floor()); let (xf, yf) = (x - xi, y - yi); let (u, w) = (xf * xf * (3.0 - 2.0 * xf), yf * yf * (3.0 - 2.0 * yf)); let p = self.p; let (i, j) = ((xi as i32).rem_euclid(p), (yi as i32).rem_euclid(p));
        let i1 = if i + 1 == p { 0 } else { i + 1 }; let r0 = j * p; let r1 = if j + 1 == p { 0 } else { r0 + p }; let g = |k: i32| self.v[k as usize] as f64; let (a, b, c, d) = (g(r0 + i), g(r0 + i1), g(r1 + i), g(r1 + i1)); a + (b - a) * u + (c - a) * w + (a - b - c + d) * u * w
    }
    #[inline(always)] pub fn sum(&self, x: f64, y: f64, oct: i32) -> f64 { let (mut s, mut a, mut f, mut n) = (0.0, 0.5, 1.0, 0.0); for _ in 0..oct { s += a * self.at(x * f, y * f); n += a; a *= 0.5; f *= 2.0; } s / n }
}

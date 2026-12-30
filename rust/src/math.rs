// Vectors, matrices, colours and the seeded chance, with the same steps of arithmetic as three.js (64 bits inside, 32 when stored), so that the shapes come out the same.
pub const PI: f64 = std::f64::consts::PI;
pub const TAU: f64 = PI * 2.0;
pub type V3 = [f64; 3];
pub type V2 = [f64; 2];

pub fn sub(a: V3, b: V3) -> V3 { [a[0] - b[0], a[1] - b[1], a[2] - b[2]] }
pub fn add(a: V3, b: V3) -> V3 { [a[0] + b[0], a[1] + b[1], a[2] + b[2]] }
pub fn mul(a: V3, k: f64) -> V3 { [a[0] * k, a[1] * k, a[2] * k] }
pub fn dot(a: V3, b: V3) -> f64 { a[0] * b[0] + a[1] * b[1] + a[2] * b[2] }
pub fn cross(a: V3, b: V3) -> V3 { [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]] }
pub fn len(a: V3) -> f64 { (a[0] * a[0] + a[1] * a[1] + a[2] * a[2]).sqrt() }
// (three.js divides by multiplying with the inverse)
pub fn norm(a: V3) -> V3 { let l = len(a); let k = 1.0 / if l == 0.0 { 1.0 } else { l }; mul(a, k) }
pub fn hypot(a: f64, b: f64) -> f64 { (a * a + b * b).sqrt() }
pub fn smoothstep(x: f64, a: f64, b: f64) -> f64 { if x <= a { 0.0 } else if x >= b { 1.0 } else { let t = (x - a) / (b - a); t * t * (3.0 - 2.0 * t) } }
pub fn lerp(a: f64, b: f64, t: f64) -> f64 { (1.0 - t) * a + t * b }

// column by column, as WebGL takes them
#[derive(Clone, Copy, PartialEq)]
pub struct M4(pub [f64; 16]);
impl M4 {
    pub const ID: M4 = M4([1., 0., 0., 0., 0., 1., 0., 0., 0., 0., 1., 0., 0., 0., 0., 1.]);
    pub fn move_to(x: f64, y: f64, z: f64) -> M4 { let mut m = M4::ID; m.0[12] = x; m.0[13] = y; m.0[14] = z; m }
    pub fn scale(x: f64, y: f64, z: f64) -> M4 { let mut m = M4::ID; m.0[0] = x; m.0[5] = y; m.0[10] = z; m }
    pub fn rot_x(a: f64) -> M4 { let (s, c) = (a.sin(), a.cos()); M4([1., 0., 0., 0., 0., c, s, 0., 0., -s, c, 0., 0., 0., 0., 1.]) }
    pub fn rot_y(a: f64) -> M4 { let (s, c) = (a.sin(), a.cos()); M4([c, 0., -s, 0., 0., 1., 0., 0., s, 0., c, 0., 0., 0., 0., 1.]) }
    pub fn basis(x: V3, y: V3, z: V3) -> M4 { M4([x[0], x[1], x[2], 0., y[0], y[1], y[2], 0., z[0], z[1], z[2], 0., 0., 0., 0., 1.]) }
    pub fn at(mut self, x: f64, y: f64, z: f64) -> M4 { self.0[12] = x; self.0[13] = y; self.0[14] = z; self }
    // what stands at `eye` and looks at `target` (three.js Matrix4.lookAt: its z points from the target to the eye)
    pub fn look_at(eye: V3, target: V3, up: V3) -> M4 {
        let mut z = sub(eye, target); if dot(z, z) == 0.0 { z[2] = 1.0; } z = norm(z); let mut x = cross(up, z);
        if dot(x, x) == 0.0 { if up[2].abs() == 1.0 { z[0] += 0.0001; } else { z[2] += 0.0001; } z = norm(z); x = cross(up, z); }
        x = norm(x); let y = cross(z, x); M4::basis(x, y, z)
    }
    pub fn times(&self, b: &M4) -> M4 { let (a, b) = (&self.0, &b.0); let mut o = [0.0; 16]; for c in 0..4 { for r in 0..4 { o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; } } M4(o) }
    pub fn point(&self, p: V3) -> V3 {
        let e = &self.0; let w = 1.0 / (e[3] * p[0] + e[7] * p[1] + e[11] * p[2] + e[15]);
        [(e[0] * p[0] + e[4] * p[1] + e[8] * p[2] + e[12]) * w, (e[1] * p[0] + e[5] * p[1] + e[9] * p[2] + e[13]) * w, (e[2] * p[0] + e[6] * p[1] + e[10] * p[2] + e[14]) * w]
    }
    // directions: turned, not moved, not made one long
    pub fn dir(&self, p: V3) -> V3 { let e = &self.0; [e[0] * p[0] + e[4] * p[1] + e[8] * p[2], e[1] * p[0] + e[5] * p[1] + e[9] * p[2], e[2] * p[0] + e[6] * p[1] + e[10] * p[2]] }
    pub fn inverse(&self) -> M4 {
        let m = &self.0; let mut inv = [0.0; 16];
        inv[0] = m[5] * m[10] * m[15] - m[5] * m[11] * m[14] - m[9] * m[6] * m[15] + m[9] * m[7] * m[14] + m[13] * m[6] * m[11] - m[13] * m[7] * m[10];
        inv[4] = -m[4] * m[10] * m[15] + m[4] * m[11] * m[14] + m[8] * m[6] * m[15] - m[8] * m[7] * m[14] - m[12] * m[6] * m[11] + m[12] * m[7] * m[10];
        inv[8] = m[4] * m[9] * m[15] - m[4] * m[11] * m[13] - m[8] * m[5] * m[15] + m[8] * m[7] * m[13] + m[12] * m[5] * m[11] - m[12] * m[7] * m[9];
        inv[12] = -m[4] * m[9] * m[14] + m[4] * m[10] * m[13] + m[8] * m[5] * m[14] - m[8] * m[6] * m[13] - m[12] * m[5] * m[10] + m[12] * m[6] * m[9];
        inv[1] = -m[1] * m[10] * m[15] + m[1] * m[11] * m[14] + m[9] * m[2] * m[15] - m[9] * m[3] * m[14] - m[13] * m[2] * m[11] + m[13] * m[3] * m[10];
        inv[5] = m[0] * m[10] * m[15] - m[0] * m[11] * m[14] - m[8] * m[2] * m[15] + m[8] * m[3] * m[14] + m[12] * m[2] * m[11] - m[12] * m[3] * m[10];
        inv[9] = -m[0] * m[9] * m[15] + m[0] * m[11] * m[13] + m[8] * m[1] * m[15] - m[8] * m[3] * m[13] - m[12] * m[1] * m[11] + m[12] * m[3] * m[9];
        inv[13] = m[0] * m[9] * m[14] - m[0] * m[10] * m[13] - m[8] * m[1] * m[14] + m[8] * m[2] * m[13] + m[12] * m[1] * m[10] - m[12] * m[2] * m[9];
        inv[2] = m[1] * m[6] * m[15] - m[1] * m[7] * m[14] - m[5] * m[2] * m[15] + m[5] * m[3] * m[14] + m[13] * m[2] * m[7] - m[13] * m[3] * m[6];
        inv[6] = -m[0] * m[6] * m[15] + m[0] * m[7] * m[14] + m[4] * m[2] * m[15] - m[4] * m[3] * m[14] - m[12] * m[2] * m[7] + m[12] * m[3] * m[6];
        inv[10] = m[0] * m[5] * m[15] - m[0] * m[7] * m[13] - m[4] * m[1] * m[15] + m[4] * m[3] * m[13] + m[12] * m[1] * m[7] - m[12] * m[3] * m[5];
        inv[14] = -m[0] * m[5] * m[14] + m[0] * m[6] * m[13] + m[4] * m[1] * m[14] - m[4] * m[2] * m[13] - m[12] * m[1] * m[6] + m[12] * m[2] * m[5];
        inv[3] = -m[1] * m[6] * m[11] + m[1] * m[7] * m[10] + m[5] * m[2] * m[11] - m[5] * m[3] * m[10] - m[9] * m[2] * m[7] + m[9] * m[3] * m[6];
        inv[7] = m[0] * m[6] * m[11] - m[0] * m[7] * m[10] - m[4] * m[2] * m[11] + m[4] * m[3] * m[10] + m[8] * m[2] * m[7] - m[8] * m[3] * m[6];
        inv[11] = -m[0] * m[5] * m[11] + m[0] * m[7] * m[9] + m[4] * m[1] * m[11] - m[4] * m[3] * m[9] - m[8] * m[1] * m[7] + m[8] * m[3] * m[5];
        inv[15] = m[0] * m[5] * m[10] - m[0] * m[6] * m[9] - m[4] * m[1] * m[10] + m[4] * m[2] * m[9] + m[8] * m[1] * m[6] - m[8] * m[2] * m[5];
        let d = 1.0 / (m[0] * inv[0] + m[1] * inv[4] + m[2] * inv[8] + m[3] * inv[12]); for v in &mut inv { *v *= d; } M4(inv)
    }
    // the matrix that turns normals: the inverse, transposed, of the upper left nine
    pub fn normal(&self) -> [f64; 9] {
        let e = &self.0; let (a, b, c) = ([e[0], e[1], e[2]], [e[4], e[5], e[6]], [e[8], e[9], e[10]]); let (x, y, z) = (cross(b, c), cross(c, a), cross(a, b)); let d = 1.0 / dot(a, x);
        [x[0] * d, x[1] * d, x[2] * d, y[0] * d, y[1] * d, y[2] * d, z[0] * d, z[1] * d, z[2] * d]
    }
    pub fn perspective(fov: f64, aspect: f64, near: f64, far: f64) -> M4 {
        let top = near * (PI / 180.0 * 0.5 * fov).tan(); let h = 2.0 * top; let w = aspect * h; let (l, r, b) = (-0.5 * w, -0.5 * w + w, top - h);
        M4([2.0 * near / (r - l), 0., 0., 0., 0., 2.0 * near / (top - b), 0., 0., (r + l) / (r - l), (top + b) / (top - b), -(far + near) / (far - near), -1., 0., 0., -2.0 * far * near / (far - near), 0.])
    }
    pub fn ortho(l: f64, r: f64, t: f64, b: f64, n: f64, f: f64) -> M4 { let (w, h, p) = (1.0 / (r - l), 1.0 / (t - b), 1.0 / (f - n)); M4([2.0 * w, 0., 0., 0., 0., 2.0 * h, 0., 0., 0., 0., -2.0 * p, 0., -(r + l) * w, -(t + b) * h, -(f + n) * p, 1.]) }
    pub fn f32(&self) -> [f32; 16] { self.0.map(|v| v as f32) }
}
pub fn nine(m: &[f64; 9], v: V3) -> V3 { [m[0] * v[0] + m[3] * v[1] + m[6] * v[2], m[1] * v[0] + m[4] * v[1] + m[7] * v[2], m[2] * v[0] + m[5] * v[1] + m[8] * v[2]] }

// colours as three.js keeps them: from the screen's values to light
pub fn lin(c: f64) -> f64 { if c < 0.04045 { c * 0.0773993808 } else { (c * 0.9478672986 + 0.0521327014).powf(2.4) } }
pub fn hex(c: u32) -> V3 { [lin((c >> 16 & 255) as f64 / 255.0), lin((c >> 8 & 255) as f64 / 255.0), lin((c & 255) as f64 / 255.0)] }

// src/noise.js rng(): the same numbers in the same order
pub struct Rng(i32);
impl Rng {
    pub fn new(seed: i32) -> Rng { Rng(seed) }
    pub fn r(&mut self) -> f64 {
        self.0 = self.0.wrapping_add(0x6d2b79f5); let s = self.0; let mut t = (s ^ ((s as u32) >> 15) as i32).wrapping_mul(1 | s);
        t = t.wrapping_add((t ^ ((t as u32) >> 7) as i32).wrapping_mul(61 | t)) ^ t; ((t ^ ((t as u32) >> 14) as i32) as u32) as f64 / 4294967296.0
    }
}

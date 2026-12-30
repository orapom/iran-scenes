// The light of the hall (light.js and the scene's applyColors): the sun, the lamps and floodlights, the map of the pools' colour on the floor, and how much of each there is by day and by night.
use crate::layout::*; use crate::math::*;
#[allow(non_snake_case)]
pub fn SUN() -> V3 { let (az, el) = (0.24f64, 0.28f64); norm([-az.sin() * el.cos(), el.sin(), -az.cos() * el.cos()]) }
pub const LAMP_Y: f64 = 2.72;
pub fn lamps() -> Vec<V3> { bay_x().iter().flat_map(|&x| [[x, LAMP_Y, -4.06], [x, LAMP_Y, 4.06]]).collect() }
// x, z, colour, strength, height
pub const FLOODS: [(f64, f64, u32, f64, f64); 12] = [(10.6, -19.35, 0xffc070, 2.0, 0.15), (12.2, -14.2, 0x4d7cff, 3.0, 0.15), (12.2, -24.5, 0x38e0a8, 2.4, 0.15), (-15.8, -19.35, 0xffb060, 1.5, 0.15), (-16.6, -12.2, 0x6f7cff, 0.7, 0.15), (-16.6, -26.5, 0x6f7cff, 0.7, 0.15), (-9.5, -9.6, 0xb9a8d8, 0.3, 0.15), (8.6, -9.6, 0xb9a8d8, 0.3, 0.15), (-9.5, -29.2, 0xffc890, 0.5, 0.15), (2.8, -29.2, 0xffc890, 0.5, 0.15), (-24.2, 1.0, 0xfff0d8, 3.4, 6.2), (-20.3, 7.0, 0xfff0d8, 3.4, 6.2)];
pub const BM: [f64; 4] = [-END_X, -WIN_Y, END_X, WALL_Y];   // the map of the pools: x0, z0, x1, z1, a cell each 10 cm

// for each cell of the floor the glass colour its ray of sun comes through, times the rugs' colour, blurred about half a metre. px: the light the glass passes, w x h points
pub fn bounce(px: &[u8], w: usize, h: usize) -> (Vec<u8>, usize, usize) {
    let sun = SUN(); let (nx, nz) = (((BM[2] - BM[0]) / 0.1 + 0.5).floor() as usize, ((BM[3] - BM[1]) / 0.1 + 0.5).floor() as usize); let mut a = vec![0f32; nx * nz * 3]; let rug = [0.53, 0.46, 0.41]; let table: Vec<f64> = (0..256).map(|v| (v as f64 / 255.0).powf(2.2)).collect();
    for j in 0..nz { for i in 0..nx { let (x, z) = (BM[0] + (i as f64 + 0.5) * 0.1, BM[1] + (j as f64 + 0.5) * 0.1); let t = (-WIN_Y - z) / sun[2]; if t < 0.0 { continue; } let (hx, hy) = (x + sun[0] * t, sun[1] * t); let bx = (hx / PITCH + 3.5).floor(); if !(0.0..=6.0).contains(&bx) { continue; }
        let (u, v) = ((hx - (bx - 3.0) * PITCH) / WIN_W + 0.5, hy / WIN_CROWN); if !(0.0..=1.0).contains(&u) || !(0.0..=1.0).contains(&v) { continue; }
        let xx = (((u + bx) / 7.0 * w as f64).floor() as usize).min(w - 1); let y = (((1.0 - v) * h as f64).floor() as usize).min(h - 1); let k = (y * w + xx) * 4; for c in 0..3 { a[(j * nx + i) * 3 + c] = (table[px[k + c] as usize] * rug[c]) as f32; } } }
    for _ in 0..2 { let r = 3i32; let mut b = vec![0f32; a.len()];
        for j in 0..nz { for i in 0..nx { for c in 0..3 { let (mut s, mut n) = (0.0f64, 0.0); for k in -r..=r { let ii = i as i32 + k; if ii >= 0 && ii < nx as i32 { s += a[(j * nx + ii as usize) * 3 + c] as f64; n += 1.0; } } b[(j * nx + i) * 3 + c] = (s / n) as f32; } } }
        for j in 0..nz { for i in 0..nx { for c in 0..3 { let (mut s, mut n) = (0.0f64, 0.0); for k in -r..=r { let jj = j as i32 + k; if jj >= 0 && jj < nz as i32 { s += b[(jj as usize * nx + i) * 3 + c] as f64; n += 1.0; } } a[(j * nx + i) * 3 + c] = (s / n) as f32; } } } }
    let mut o = Vec::with_capacity(nx * nz * 4); for q in a.chunks_exact(3) { for c in 0..3 { o.push(((q[c] as f64 * 2.0 * 255.0 + 0.5).floor()).min(255.0) as u8); } o.push(255); } (o, nx, nz)
}

// how much of everything at the hour the scene was composed for (n = 0) and in a full night (n = 1)
#[derive(Clone, Copy)]
pub struct Hour { pub sun: f64, pub sun_on: f64, pub bounce: f64, pub fill: f64, pub inside: f64, pub halo: f64, pub blow: f64, pub beam: f64, pub sky: f64, pub sky_col: V3, pub flood: f64, pub hemi: f64, pub hemi_sky: V3, pub hemi_ground: V3, pub lamp: f64, pub back: u32 }
pub fn hour(n: f64) -> Hour {
    let day = 1.0 - n; let lamp = smoothstep(n, 0.3, 1.0); let shade = 1.0 + 0.7 * (1.0 - smoothstep(-SUN()[2], 0.3, 0.8)); let mix = |a: u32, b: u32| { let (a, b) = (hex(a), hex(b)); std::array::from_fn(|i| a[i] + (b[i] - a[i]) * n) };
    Hour { sun: 62.0 * day, sun_on: if n > 0.98 { 0.0 } else { 1.0 }, bounce: 17.0 * day, fill: 0.72 * day * shade, inside: lerp(3.7, 0.17, n), halo: 0.26 * day, blow: day, beam: 0.0015 * day, sky: lerp(2.3, 0.1, n), sky_col: hex(if n > 0.5 { 0x7a86d0 } else { 0xc8d4e4 }), flood: lamp, hemi: lerp(0.72, 0.8, n) * (1.0 + (shade - 1.0) * day), hemi_sky: mix(0xb9bcc0, 0xa39d9f), hemi_ground: mix(0xb3a08c, 0x86706c), lamp, back: if n > 0.5 { 0x05070d } else { 0xaeb4b0 } }
}

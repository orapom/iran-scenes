// Sheets of numbers the shrines work out point by point: polished marble, gilded plates, broad noise (src/lib/shrine/, src/scenes/imam-reza-shrine/tex.js, line by line). A library: any place may name them,
// with its numbers, in tools/carry/scenes/<id>.js. All square; colour with the polish in the fourth number, and the relief's slopes.
use crate::math::*; use crate::noise::*; use crate::read::*;
type Two = Vec<(i32, Vec<u8>)>;
pub fn make(r: &mut Rd) -> Two { let k = r.uv(); let v = r.many(|r| r.d()); match k { 0 => noise(&v), 1 => gold(v[0] as usize), 2 => marble(v[0] as usize), 3 => plates(&v), 4 => paving(&v), _ => worn(v[0] as usize) } }
#[inline(always)] fn b(v: f64) -> u8 { v.min(255.0) as i64 as u8 }
fn slopes(h: &[f32], s: usize, k: f64) -> Vec<u8> {
    let mut o = vec![255u8; s * s * 4]; for y in 0..s { let (up, dn) = ((y + 1) % s * s, (y + s - 1) % s * s); for x in 0..s { let dx = (h[y * s + (x + 1) % s] as f64 - h[y * s + (x + s - 1) % s] as f64) * k; let dy = (h[up + x] as f64 - h[dn + x] as f64) * k; let l = (dx * dx + dy * dy + 1.0).sqrt(); let i = (y * s + x) * 4; o[i] = b((-dx / l * 0.5 + 0.5) * 255.0); o[i + 1] = b((-dy / l * 0.5 + 0.5) * 255.0); o[i + 2] = b((1.0 / l * 0.5 + 0.5) * 255.0); } } o
}
fn sheet(s: usize, k: f64, f: impl Fn(usize, usize) -> ([f64; 4], f64)) -> Two { let mut p = vec![0u8; s * s * 4]; let mut h = vec![0f32; s * s]; for y in 0..s { for x in 0..s { let (c, z) = f(x, y); let i = (y * s + x) * 4; for q in 0..4 { p[i + q] = b(c[q] * 255.0); } h[y * s + x] = z as f32; } } let n = slopes(&h, s, k); vec![(s as i32, p), (s as i32, n)] }
// four sums of noise side by side: size, the first seed
fn noise(v: &[f64]) -> Two { let s = v[0] as usize; let n: Vec<Noise> = [8, 16, 32, 64].iter().enumerate().map(|(i, p)| Noise::new(v[1] as i32 + i as i32, *p)).collect(); let mut o = vec![0u8; s * s * 4]; for y in 0..s { for x in 0..s { let (u, w) = (x as f64 / s as f64, y as f64 / s as f64); for (i, (m, c)) in [(8.0, 4), (16.0, 4), (32.0, 3), (64.0, 2)].into_iter().enumerate() { o[(y * s + x) * 4 + i] = b(n[i].sum(u * m, w * m, c) * 255.0); } } } vec![(s as i32, o)] }
fn marble(s: usize) -> Two {
    const M: f64 = 9.6; let mut r = Rng::new(907); let (na, nb, nc, nw) = (Noise::new(71, 16), Noise::new(72, 64), Noise::new(73, 128), Noise::new(74, 32)); let (cols, rows) = (6i64, 10i64); let (cw, rh) = (1.0 / 6.0, 1.0 / 10.0); let tint: Vec<[f64; 4]> = (0..cols * rows * 2).map(|_| { let v = 0.88 + r.r() * 0.12; let w = r.r() * 0.05 - 0.025; let a = r.r() * PI; [v, w, a, r.r() * 50.0] }).collect(); let bw = 0.26 / M;
    sheet(s, 1.2, |x, y| {
        let (u, v) = (x as f64 / s as f64, y as f64 / s as f64); let (mut d1, mut d2, mut id) = (9.0f64, 9.0f64, 0i64); let ci = (u / cw).floor() as i64;
        for di in -1..=1 { let c = ci + di; let cx = (c as f64 + 0.5) * cw; let off = if c.rem_euclid(2) != 0 { 0.5 } else { 0.0 }; let rj = (v / rh - off).floor() as i64; for dj in -1..=2 { let cy = ((rj + dj) as f64 + 0.5 + off) * rh; let dx = (u - cx) / cw * 0.87; let dy = (v - cy) / rh; let dd = dx * dx + dy * dy; if dd < d1 { d2 = d1; d1 = dd; id = c.rem_euclid(cols) * rows + (rj + dj).rem_euclid(rows); } else if dd < d2 { d2 = dd; } } }
        let t = tint[id as usize % tint.len()]; let edge = (d2.sqrt() - d1.sqrt()) * rh * M; let (bu, bv) = (u.min(1.0 - u), v.min(1.0 - v)); let band = bu < bw / 2.0 || bv < bw / 2.0; let q = (u * t[2].cos() + v * t[2].sin()) * 26.0 + t[3]; let warp = nw.sum(u * 10.0 + t[3], v * 10.0, 3) * 6.0;
        let vein = (1.0 - ((q + warp) * 1.3).sin().abs()).powi(16); let cloud = na.sum(u * 12.0 + t[3], v * 12.0, 3); let fine = nc.at(u * 128.0, v * 128.0);
        let mut c = if band { let l = 0.6 + (cloud - 0.5) * 0.1 + (fine - 0.5) * 0.05 + vein * 0.08; [l * 0.98, l, l * 1.03] } else { let l = 0.88 * t[0] + (cloud - 0.5) * 0.1 - vein * 0.14 + (fine - 0.5) * 0.04; [l * (0.975 + t[1]), l * (0.99 + t[1] * 0.5), l * (1.0 - t[1] * 0.2)] };
        let jd = if band { (bu - bw / 2.0).abs().min((bv - bw / 2.0).abs()) * M * 100.0 } else { edge * 100.0 }; let jm = ((jd - 0.4) / 0.9).clamp(0.0, 1.0); let jc = if band { 0.36 } else { 0.42 }; let wear = nb.sum(u * 6.0, v * 6.0, 2); let dirt = (wear - 0.58).max(0.0) * 0.45; for (i, (a, d)) in [(1.0, 1.0), (0.98, 1.05), (0.96, 1.12)].into_iter().enumerate() { c[i] = (c[i] * jm + jc * a * (1.0 - jm)) * (1.0 - dirt * d); }
        ([c[0], c[1], c[2], 0.1 + (1.0 - jm) * 0.2 + wear * 0.18 + if band { 0.05 } else { 0.0 }], jm * 0.9 + (fine - 0.5) * 0.02)
    })
}
fn gold(s: usize) -> Two {
    let mut r = Rng::new(1201); let (na, nb) = (Noise::new(81, 32), Noise::new(82, 256)); let (rows, cols) = (24usize, 18usize); let (ch, cw) = (s as f64 / 24.0, s as f64 / 18.0); let pl: Vec<[f64; 4]> = (0..rows * (cols + 1)).map(|_| { let a = 0.8 + r.r().powf(0.6) * 0.2; let c = 0.16 + r.r() * 0.12; let d = r.r(); [a, c, d, r.r()] }).collect();
    sheet(s, 0.7, |x, y| {
        let j = (y as f64 / ch).floor(); let fy = y as f64 - j * ch; let gx = x as f64 / cw + if j as i64 % 2 == 1 { 0.5 } else { 0.0 }; let i = gx.floor(); let fx = (gx - i) * cw; let p = pl[j as usize * (cols + 1) + i as usize % cols]; let jd = fy.min(ch - fy).min(fx).min(cw - fx); let m = ((jd - 0.8) / 2.2).clamp(0.0, 1.0);
        let (u, v) = (x as f64 / s as f64, y as f64 / s as f64); let broad = na.sum(u * 8.0, v * 8.0, 3); let fine = nb.sum(u * 64.0, v * 64.0, 2); let tone = p[0] * (0.98 + broad * 0.025) * (0.76 + 0.24 * m); let (cx, cy) = (fx / cw - 0.5, fy / ch - 0.5);
        ([tone, tone * (0.95 + 0.06 * p[3]), tone * (0.86 + 0.12 * p[3]), p[1] + (1.0 - m) * 0.15 + (fine - 0.5) * 0.06 + (broad - 0.6).max(0.0) * 0.06], m * (0.8 - (cx * cx + cy * cy) * 0.6) + (fine - 0.5) * 0.04 + (p[2] - 0.5) * 0.05)
    })
}
// rows, columns, size, seed, seam, vary, bond (no nets of lozenges, no tilted plates yet)
fn plates(o: &[f64]) -> Two {
    let (rows, cols, s, seed, seam, vary, bond) = (o[0] as usize, o[1] as usize, o[2] as usize, o[3] as i32, o[4], o[5], o[6] != 0.0); let mut r = Rng::new(seed); let (na, nb) = (Noise::new(seed + 1, 16), Noise::new(seed + 2, 128)); let (ch, cw) = (s as f64 / rows as f64, s as f64 / cols as f64); let pl: Vec<[f64; 4]> = (0..rows * (cols + 1)).map(|_| { let t = 0.78 + r.r().powf(0.5) * 0.22; let g = 0.12 + r.r() * 0.14; let w = r.r(); [t, g, w, r.r() - 0.5] }).collect();
    sheet(s, 0.8 * (seam + 0.25).min(1.0), |x, y| {
        let j = (y as f64 / ch).floor(); let fy = y as f64 - j * ch; let gx = x as f64 / cw + if bond && j as i64 % 2 == 1 { 0.5 } else { 0.0 }; let i = gx.floor(); let fx = (gx - i) * cw; let p = pl[j as usize * (cols + 1) + (i as i64).rem_euclid(cols as i64) as usize]; let jd = fy.min(ch - fy).min(fx).min(cw - fx); let m = ((jd - 0.6) / 1.8).clamp(0.0, 1.0);
        let (u, v) = (x as f64 / s as f64, y as f64 / s as f64); let broad = na.sum(u * 6.0, v * 6.0, 3); let fine = nb.sum(u * 48.0, v * 48.0, 2); let mut nail = 0f64; for nx in [0.2, 0.5, 0.8] { let dx = fx - nx * cw; let dy = fy - (ch * 0.12).min(3.0); nail = nail.max(1.0 - (dx * dx + dy * dy) / 2.2); }
        let tone = (1.0 - (1.0 - p[0]) * vary) * (0.97 + broad * 0.05) * (1.0 - 0.28 * seam * (1.0 - m)) * (1.0 - nail * 0.18 * seam); let (cx, cy) = (fx / cw - 0.5, fy / ch - 0.5);
        ([tone, tone * (0.93 + 0.07 * p[2]), tone * (0.82 + 0.14 * p[2]), p[1] + (1.0 - m) * 0.22 + (fine - 0.5) * 0.07 + (broad - 0.62).max(0.0) * 0.1 + nail * 0.1], m * (0.75 - (cx * cx + cy * cy) * 0.5 + p[3] * cy * 0.25) + nail * 0.5 + (fine - 0.5) * 0.03)
    })
}
// panel, slab's two sides, strip, size, seed, the stone's colour, the strips'
fn paving(o: &[f64]) -> Two {
    let (panel, strip, s, seed) = (o[0], o[3], o[4] as usize, o[5] as i32); let (base, dark) = ([o[6], o[7], o[8]], [o[9], o[10], o[11]]); let mut r = Rng::new(seed); let (na, nb, nc, nw) = (Noise::new(seed + 1, 16), Noise::new(seed + 2, 64), Noise::new(seed + 3, 256), Noise::new(seed + 4, 32)); let (nx, nz) = (((panel - strip) / o[1]).round() as i64, ((panel - strip) / o[2]).round() as i64); let (sw, sd) = ((panel - strip) / nx as f64, (panel - strip) / nz as f64);
    let tt: Vec<[f64; 4]> = (0..(nx + 1) * (nz + 1)).map(|_| { let v = 0.9 + r.r() * 0.1; let w = r.r() * 0.05 - 0.025; let a = r.r() * PI; [v, w, a, r.r() * 40.0] }).collect();
    sheet(s, 1.0, |x, y| {
        let (u, v) = (x as f64 / s as f64, y as f64 / s as f64); let (mx, my) = (u * panel, v * panel); let half = strip / 2.0; let ins = mx < half || mx > panel - half || my < half || my > panel - half; let (lx, ly) = (mx - half, my - half); let (i, j) = ((lx / sw).floor(), (ly / sd).floor()); let (fx, fy) = (lx - i * sw, ly - j * sd); let t = tt[(((j as i64 + nz + 1) % (nz + 1)) * (nx + 1) + (i as i64 + nx + 1) % (nx + 1)) as usize];
        let q = (mx * t[2].cos() + my * t[2].sin()) * 2.2 + t[3]; let warp = nw.sum(u * 10.0 + t[3], v * 10.0, 3) * 5.0; let vein = (1.0 - (q + warp).sin().abs()).powi(18); let cloud = na.sum(u * 14.0 + t[3], v * 14.0, 3); let fine = nc.at(u * 256.0, v * 256.0);
        let (mut c, jd) = if ins { let l = 1.0 + (cloud - 0.5) * 0.14 + vein * 0.2 + (fine - 0.5) * 0.06; (dark.map(|d| d * l), (mx - half).abs().min((mx - (panel - half)).abs()).min((my - half).abs()).min((my - (panel - half)).abs())) } else { let l = t[0] + (cloud - 0.5) * 0.08 - vein * 0.13 + (fine - 0.5) * 0.035; ([base[0] * l * (1.0 + t[1]), base[1] * l * (1.0 + t[1] * 0.5), base[2] * l * (1.0 - t[1] * 0.3)], fx.min(sw - fx).min(fy).min(sd - fy)) };
        let jm = ((jd * 100.0 - 0.25) / 0.5).clamp(0.0, 1.0); let wear = nb.sum(u * 5.0, v * 5.0, 2); let dirt = (wear - 0.6).max(0.0) * 0.3; for (i, (a, d)) in [(1.0, 1.0), (1.0, 1.04), (0.97, 1.1)].into_iter().enumerate() { c[i] = (c[i] * jm + 0.45 * a * (1.0 - jm)) * (1.0 - dirt * d); }
        ([c[0], c[1], c[2], 0.07 + (1.0 - jm) * 0.3 + wear * 0.12], jm * 0.9 + (fine - 0.5) * 0.015)
    })
}
fn worn(s: usize) -> Two {
    let mut r = Rng::new(1777); let (na, nb) = (Noise::new(91, 16), Noise::new(92, 64)); let n = 24usize; let c = s as f64 / 24.0; let tone: Vec<f64> = (0..n * n).map(|_| 0.95 + r.r() * 0.05).collect();
    let mut a = sheet(s, 0.0, |x, y| { let (u, v) = (x as f64 / s as f64, y as f64 / s as f64); let (i, j) = ((x as f64 / c).floor(), (y as f64 / c).floor()); let (fx, fy) = (x as f64 - i * c, y as f64 - j * c); let seam = ((fx.min(c - fx).min(fy).min(c - fy) - 0.6) / 1.6).clamp(0.0, 1.0); let broad = na.sum(u * 4.0, v * 4.0, 4); let fine = nb.sum(u * 32.0, v * 32.0, 2); let t = tone[j as usize * n + i as usize] * (0.72 + 0.36 * broad) * (0.95 + 0.07 * fine) * (0.93 + 0.07 * seam); let br = (0.55 - broad).max(0.0) * 0.5; ([t, t * (0.93 - br * 0.3), t * (0.82 - br * 0.5), 0.3 + (1.0 - broad) * 0.35 + (1.0 - seam) * 0.2], 0.0) }); a.truncate(1); a
}

// A dome of the middle aisle from below (tex/dome-floral.js).
use super::kit::*;
const M: f64 = 1024.0;
fn p(r: f64, a: f64) -> V2 { [M + a.cos() * r * M, M + a.sin() * r * M] }
fn scroll(g: &mut Pen, rn: &mut Rng, r: f64, a: f64, q: f64, c: C, lw: f64) { let [x, y] = p(r, a); let s = if rn.r() < 0.5 { 1.0 } else { -1.0 }; let o = rn.r() * TAU; g.st(c); g.lw(lw); g.begin(); for i in 0..=12 { let t = i as f64 / 12.0; let k = q * M * (1.0 - t * 0.8); g.ln(x + (o + s * t * 5.0).cos() * k, y + (o + s * t * 5.0).sin() * k); } g.stroke(); }
fn leaf_(g: &mut Pen, x: f64, y: f64, l: f64, w: f64, a: f64, c: C) { g.f(c); g.begin(); g.ellipse(x, y, l, w, a, 0.0, TAU); g.fill(); }
fn cv(g: &mut Pen, a: V2, b: V2, c: V2) { g.curve(a[0], a[1], b[0], b[1], c[0], c[1]); }
fn qv(g: &mut Pen, a: V2, b: V2) { g.quad(a[0], a[1], b[0], b[1]); }
fn heart(g: &mut Pen, r0: f64, r1: f64, a: f64, d: f64) {
    let s = p(r1, a); g.begin(); g.mv(s[0], s[1]); cv(g, p(r1 - 0.03, a + d * 0.25), p(r1 - 0.045, a + d), p((r0 + r1) / 2.0, a + d)); cv(g, p(r0 + 0.012, a + d), p(r0 - 0.012, a + d * 0.55), p(r0 + 0.02, a)); cv(g, p(r0 - 0.012, a - d * 0.55), p(r0 + 0.012, a - d), p((r0 + r1) / 2.0, a - d)); cv(g, p(r1 - 0.045, a - d), p(r1 - 0.03, a - d * 0.25), p(r1, a)); g.close();
}
fn ring(g: &mut Pen, rn: &mut Rng, r0: f64, r1: f64, o: f64, fill: &[C], q: f64, roses: &[(f64, f64, f64)]) {
    let n = 24; let d = PI / n as f64 * 0.93;
    for k in 0..n { let a = (k as f64 + o) / n as f64 * TAU; heart(g, r0, r1, a, d); g.f(fill[k % fill.len()]); g.fill(); g.save(); g.clip(); for i in 0..16 { let e = r0 + (r1 - r0) * rn.r(); let b = a + (rn.r() - 0.5) * 2.0 * d; scroll(g, rn, e, b, q * 0.75, if i % 2 == 1 { 0xc9a54a } else { 0x7fb0c8 }, 1.6); } g.restore();
        heart(g, r0, r1, a, d); g.st(0x1d2f66); g.lw(M * 0.0075); g.stroke(); g.st(0xe0bc4e); g.lw(M * 0.004); g.stroke(); for &(t, s, z) in roses { let [x, y] = p(r0 + (r1 - r0) * t, a + s * d); vrose(g, x, y, M * q * z, rn, k + (s != 0.0) as usize); } }
}
pub fn floral() -> Pen {
    let s = 2048.0; let mut g = Pen::new(2048, 2048); let g = &mut g; let mut r = Rng::new(41); let n = 24usize;
    g.fill_ink(radial(M, M, M, &[(0.0, 0x3c3a5e, 1.0), (0.18, 0x5d3f63, 1.0), (0.42, 0x7d4a68, 1.0), (0.7, 0x8a5a78, 1.0), (0.74, 0xcdb9bb, 1.0), (1.0, 0xd2b3b0, 1.0)])); g.fill_rect(0.0, 0.0, s, s); g.cap(Cap::Round); g.join(Join::Round);
    for k in 0..1500 { let e = 0.72 + r.r() * 0.2; let a = r.r() * TAU; let q = 0.008 + r.r() * 0.012; scroll(g, &mut r, e, a, q, [0x3d5e8f, 0x8f4a62, 0x2f6a5c, 0xb98a3a][k % 4], 1.6); }
    for k in 0..n * 2 { let a = (k as f64 + 0.5) / (n * 2) as f64 * TAU; for q in -3i32..=3 { let [x, y] = p(0.845 + 0.012 * (3 - q.abs()) as f64, a + q as f64 * 0.011); leaf_(g, x, y, M * 0.024, M * 0.0045, a + q as f64 * 0.24, 0x1f4f43); } }
    for (e, n, q, o) in [(0.768, 48, 0.018, 0.5), (0.812, 48, 0.0235, 0.0), (0.872, 72, 0.0165, 0.5), (0.905, 96, 0.011, 0.0)] { for k in 0..n { let a = (k as f64 + o) / n as f64 * TAU; let [x, y] = p(e, a); for s in [-1.0, 1.0] { let [lx, ly] = p(e + 0.004, a + s * q * 1.35 / e); leaf_(g, lx, ly, M * q * 0.62, M * q * 0.26, a + s * 0.9, if k % 2 == 1 { 0x2f7a68 } else { 0x35589a }); } vrose(g, x, y, M * q, &mut r, k); } }
    for k in 0..n { let a = (k as f64 + 0.5) / n as f64 * TAU; g.f(0xefe2c8); g.st(0xd9ae3e); g.lw(M * 0.005); g.begin(); let s = p(0.6, a - 0.1); g.mv(s[0], s[1]); qv(g, p(0.7, a - 0.07), p(0.765, a)); qv(g, p(0.7, a + 0.07), p(0.6, a + 0.1)); g.fill(); g.stroke(); let [x, y] = p(0.7, a); vrose(g, x, y, M * 0.016, &mut r, 1); }
    ring(g, &mut r, 0.55, 0.735, 0.0, &[0x2b4fa6], 0.03, &[(0.62, 0.0, 0.95), (0.32, 0.45, 0.78), (0.32, -0.45, 0.78)]); ring(g, &mut r, 0.415, 0.565, 0.5, &[0x6d3f6e, 0x3f5592], 0.026, &[(0.6, 0.0, 0.95), (0.28, 0.0, 0.6)]);
    ring(g, &mut r, 0.305, 0.43, 0.0, &[0x8a4460], 0.021, &[(0.6, 0.0, 0.9)]); ring(g, &mut r, 0.22, 0.32, 0.5, &[0x5b3a68, 0x8a4460], 0.0145, &[(0.58, 0.0, 0.9)]); ring(g, &mut r, 0.155, 0.235, 0.0, &[0xa4853c], 0.0105, &[(0.6, 0.0, 0.8)]);
    for (e, n, a, b) in [(0.165, 24, 0x1f2140, 0xc9b48c), (0.125, 24, 0x8f4a62, 0x23264a), (0.085, 16, 0x17182c, 0x5f93a6), (0.045, 12, 0xc98a96, 0x17182c), (0.018, 8, 0x17182c, 0x17182c)] { for k in 0..n { let t = (k as f64 + 0.5) / n as f64 * TAU; let d = PI / n as f64; g.f(if k % 2 == 1 { a } else { b }); g.begin(); g.mv(M, M); g.to(p(e * 0.86, t - d)); qv(g, p(e * 1.12, t), p(e * 0.86, t + d)); g.fill(); } }
    let line = |g: &mut Pen, r: f64, w: f64, k: C| { g.st(k); g.lw(w * M); g.begin(); g.arc(M, M, r * M, 0.0, TAU); g.stroke(); }; line(g, 0.968, 0.075, 0x23407e);
    for k in 0..96 { let a = k as f64 / 96.0 * TAU; let d = PI / 96.0; g.st(0xe0bc4e); g.lw(M * 0.0045); g.begin(); let s = p(0.952, a - d); g.mv(s[0], s[1]); qv(g, p(0.93, a - d * 0.6), p(0.922, a)); qv(g, p(0.93, a + d * 0.6), p(0.952, a + d)); g.stroke(); let [x, y] = p(0.94, a + d); vrose(g, x, y, M * 0.0075, &mut r, k); }
    line(g, 0.958, 0.008, 0xefe3c6); line(g, 0.968, 0.012, 0x2f98a0); line(g, 0.982, 0.016, 0x17182c); line(g, 0.995, 0.012, 0x2f98a0); speckle(g, s, s, &mut r); std::mem::replace(g, Pen::new(0, 0))
}

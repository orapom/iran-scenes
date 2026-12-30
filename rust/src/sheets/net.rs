// The panels of the lozenge net between the arches and the domes, four for the middle aisle, four for the side aisles (tex/net.js).
use super::kit::*;
pub fn net() -> Pen {
    let q_ = 512.0; let mut g = Pen::new(2048, 1024); let g = &mut g; let mut r = Rng::new(31); let rib = q_ * 0.085; let m = q_ / 2.0;
    for v in 0..8usize {
        let mid = v < 4; let i = (if mid { rib * 0.72 } else { rib }) + 6.0; let w = q_ - 2.0 * i; g.save(); g.translate((v % 4) as f64 * q_, if mid { 0.0 } else { q_ }); g.begin(); g.rect(0.0, 0.0, q_, q_); g.clip();
        if mid {
            let [bg, sc, bd, ln] = [[0x27418c, 0xd6ae48, 0xc8dbe0, 0x2f8f9c], [0xbf9436, 0x2c4a86, 0xe9dcc0, 0xa23f5c], [0x7d3152, 0xdcb65c, 0xc8dbe0, 0x27418c], [0xc7a04a, 0x1f5f6a, 0xe9dcc0, 0x27418c]][v]; g.f(0x17161c); g.fill_rect(0.0, 0.0, q_, q_);
            for t in [false, true] { for q in [rib * 0.36, q_ - rib * 0.36] { g.st(0xd2ab4a); g.lw(4.0); g.begin(); for k in 0..=160 { let p = k as f64 / 160.0 * q_; let o = (k as f64 / 160.0 * TAU * 16.0).sin() * 6.0; if t { g.ln(q + o, p) } else { g.ln(p, q + o) } } g.stroke(); } }
            g.f(bd); g.fill_rect(i, i, w, w); g.f(ln); g.fill_rect(i + 9.0, i + 9.0, w - 18.0, w - 18.0);
            for k in 0..24usize { for q in [i + 21.0, q_ - i - 21.0] { for t in [false, true] { let p = i + 14.0 + (k as f64 + 0.5) / 24.0 * (w - 28.0); let (a, b) = if k % 2 == 1 { (0xefe2c2, 0xd98a9d) } else { (0xd98a9d, 0xefe2c2) }; flower(g, if t { q } else { p }, if t { p } else { q }, 7.5, 5, a, b, k as f64); } } }
            let j = i + 34.0; g.f(bd); g.fill_rect(j - 4.0, j - 4.0, q_ - 2.0 * j + 8.0, q_ - 2.0 * j + 8.0); g.f(bg); g.fill_rect(j, j, q_ - 2.0 * j, q_ - 2.0 * j);
            let mut q = Pen::new(256, 256); let l = m - j; q.save(); q.translate(j, j); q.begin(); q.rect(0.0, 0.0, l, l); q.clip(); q.cap(Cap::Round);
            for k in 0..130 { let (x, y) = (r.r() * l, r.r() * l); let e = 5.0 + r.r() * 8.0; let o = r.r() * TAU; if k % 2 == 1 { q.sta(0x141834, 0.55) } else { q.sta(0xecdebe, 0.6) } q.lw(1.5); q.begin(); q.arc(x, y, e, o, o + 3.6); q.stroke(); }
            let curls = [(0.62, 0.40, 0.24, 0.6, 1.0), (0.34, 0.66, 0.21, 3.4, -1.0), (0.27, 0.27, 0.17, 1.2, 1.0), (0.86, 0.72, 0.15, 5.0, -1.0), (0.75, 0.13, 0.12, 2.2, 1.0), (0.12, 0.83, 0.12, 0.4, -1.0)];
            for (lw, st) in [(8.5, 0x17162a), (4.6, sc)] { for (x, y, r, o, s) in curls { q.st(st); q.lw(lw); q.begin(); for k in 0..=40 { let t = k as f64 / 40.0; let e = r * l * (1.25 - t); q.ln(x * l + (o + s * t * 6.0f64).cos() * e, y * l + (o + s * t * 6.0f64).sin() * e); } q.stroke(); } }
            for (x, y, e, _, _) in curls { for s in [-1.0, 1.0] { q.f(0x2f7a68); q.begin(); q.ellipse(x * l + s * e * l * 0.55, y * l + e * l * 0.3, e * l * 0.32, e * l * 0.14, s * 0.7, 0.0, TAU); q.fill(); } vrose(&mut q, x * l, y * l, e * l * 0.46, &mut r, (x * 10.0) as usize); }
            for k in 0..16 { let (x, y) = (r.r() * l, r.r() * l); let e = 5.0 + r.r() * 4.0; vrose(&mut q, x, y, e, &mut r, k); } q.restore();
            for (sx, sy) in [(1.0, 1.0), (-1.0, 1.0), (1.0, -1.0), (-1.0, -1.0)] { g.save(); g.translate(m, m); g.scale(sx, sy); g.translate(-m, -m); g.sheet(&q, 256.0, 256.0); g.restore(); }
            g.f(bd); g.begin(); for k in 0..=80 { let t = k as f64 / 80.0 * TAU; let r = 58.0 * (1.0 - 0.16 * (t * 4.0).sin().abs()); g.ln(m + t.cos() * r, m + t.sin() * r); } g.fill(); g.st(sc); g.lw(5.0); g.stroke(); vrose(g, m, m, 38.0, &mut r, 0);
        } else {
            g.f(0xcdb68c); g.fill_rect(0.0, 0.0, q_, q_); for k in 0..20 { let k = k as f64; let f = 0.9 + r.r() * 0.16; g.fill_ink(rgb((214.0 * f) as i32, (192.0 * f) as i32, (150.0 * f) as i32)); for q in [0.0, q_ - rib] { g.fill_rect(q, k * q_ / 20.0 + 1.5, rib, q_ / 20.0 - 3.0); g.fill_rect(k * q_ / 20.0 + 1.5, q, q_ / 20.0 - 3.0, rib); } }
            let u = v - 4; let bu = 0xdcc68f; let pk = 0xa8455c; g.f([TUR, BLK, BLK, TUR][u]); g.fill_rect(rib, rib, q_ - 2.0 * rib, q_ - 2.0 * rib); g.f([BLK, bu, TUR, BLK][u]); g.fill_rect(rib + 13.0, rib + 13.0, q_ - 2.0 * rib - 26.0, q_ - 2.0 * rib - 26.0);
            let n = if v % 2 == 1 { 8 } else { 10 }; let (a_, b_, d_, iv) = ([TUR, BLK, bu, bu][u], [bu, TUR, BLK, TUR][u], [TUR, BLK, BLK, 0x2f6f9c][u], [bu, TUR, bu, pk][u]);
            let po = |g: &mut Pen, r: &mut Rng, x: f64, y: f64, pts: &[(f64, f64)], k: C| { let f = 0.8 + r.r() * 0.34; let q = |v: u32| (v as f64 * f).min(255.0) as i32; g.fill_ink(rgb(q(k >> 16), q(k >> 8 & 255), q(k & 255))); g.begin(); for (e, a) in pts { let (jx, jy) = ((r.r() - 0.5) * 2.0, (r.r() - 0.5) * 2.0); g.ln(x + a.cos() * e + jx, y + a.sin() * e + jy); } g.close(); g.fill(); };
            let star = |g: &mut Pen, rn: &mut Rng, x: f64, y: f64, r: f64| { let d = PI / n as f64; let core: Vec<(f64, f64)> = (0..2 * n).map(|q| (if q % 2 == 1 { r * 0.13 } else { r * 0.26 }, q as f64 * d)).collect(); po(g, rn, x, y, &core, d_);
                for q in 0..n { let a = q as f64 / n as f64 * TAU; po(g, rn, x, y, &[(r * 0.2, a + d), (r * 0.34, a + d * 0.45), (r * 0.52, a + d), (r * 0.34, a + d * 1.55)], a_); po(g, rn, x, y, &[(r * 0.34, a), (r * 0.5, a - d * 0.5), (r * 0.66, a), (r * 0.5, a + d * 0.5)], iv);
                    po(g, rn, x, y, &[(r * 0.6, a + d * 0.62), (r * 0.6, a + d * 1.38), (r * 0.74, a + d * 1.5), (r * 0.84, a + d), (r * 0.74, a + d * 0.5)], b_); po(g, rn, x, y, &[(r * 0.73, a), (r * 0.84, a - d * 0.42), (r, a), (r * 0.84, a + d * 0.42)], d_); po(g, rn, x, y, &[(r * 0.94, a + d * 0.55), (r * 1.06, a + d), (r * 0.94, a + d * 1.45)], iv); } };
            g.begin(); g.rect(i, i, w, w); g.clip(); for (cx, cy) in [(0.0, 0.0), (1.0, 0.0), (0.0, 1.0), (1.0, 1.0)] { star(g, &mut r, i + cx * w, i + cy * w, 128.0); } star(g, &mut r, m, m, 176.0);
            for (cx, cy) in [(0.5, 0.0), (0.5, 1.0), (0.0, 0.5), (1.0, 0.5)] { for q in 0..8 { let a = q as f64 / 8.0 * TAU; po(g, &mut r, i + cx * w, i + cy * w, &[(12.0, a), (30.0, a - 0.24), (44.0, a), (30.0, a + 0.24)], if q % 2 == 1 { a_ } else { iv }); } }
        }
        speckle(g, q_, q_, &mut r); g.restore();
    }
    std::mem::replace(g, Pen::new(0, 0))
}

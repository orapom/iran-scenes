// The timber of the windows, standing proud of the glass (window-frame.js).
use crate::geo::*; use crate::layout::*; use crate::math::*; use crate::scene::*;
fn lining(d: f64) -> Geo {
    let mut o = vec![[-WIN_W / 2.0, 0.0]]; o.extend(head_pts(WIN_W, WIN_SPRING, WIN_CROWN, 18)); o.push([WIN_W / 2.0, 0.0]); let k = (WIN_W - 2.0 * M_FRAME) / WIN_W;
    let i: Vec<V2> = o.iter().map(|&[u, h]| [u * k, if h <= WIN_SPRING { h } else { WIN_SPRING + (h - WIN_SPRING) * (1.0 - 0.1 / (WIN_CROWN - WIN_SPRING)) }]).collect(); let mut g = Geo::default(); let mut q = |a: V3, b: V3, c: V3, e: V3| for p in [a, b, c, a, c, e] { g.pos.extend(p.map(|v| v as f32)); };
    for n in 0..o.len() - 1 { let (o0, o1, a, b) = (o[n], o[n + 1], i[n], i[n + 1]); q([o0[0], o0[1], d], [a[0], a[1], d], [b[0], b[1], d], [o1[0], o1[1], d]); q([a[0], a[1], d], [a[0], a[1], 0.0], [b[0], b[1], 0.0], [b[0], b[1], d]); } g.face_normals()
}
pub fn build(s: &mut Scene) {
    let mut parts = vec![]; let lw = (WIN_W - 2.0 * M_FRAME) / 4.0; let l0 = -WIN_W / 2.0 + M_FRAME; let iw = WIN_W - 2.0 * M_FRAME;
    for (i, x) in bay_x().into_iter().enumerate() {
        parts.push(lining(0.07).shift(x, 0.0, 0.0)); let mut bar = |u0: f64, u1: f64, y0: f64, y1: f64, d: f64| parts.push(cuboid(u1 - u0, y1 - y0, d).flat().no_uv().shift(x + (u0 + u1) / 2.0, (y0 + y1) / 2.0, d / 2.0));
        for [a, b] in RAILS { bar(-iw / 2.0, iw / 2.0, a, b, 0.065); } for q in [-1.0, 1.0] { let u = q * lw; bar(u - 0.03, u + 0.03, RAILS[0][1], 2.6 + (WIN_CROWN - 2.6) * 0.62, 0.055); }
        if i == 3 { continue; }
        for l in 0..4 { let a = l0 + l as f64 * lw; let b = a + lw; let e = lw * (1.0 - LEAF_SHARE) / 2.0; bar(a + 0.006, a + e, 0.06, 1.975, 0.04); bar(b - e, b - 0.006, 0.06, 1.975, 0.04); bar(a + e, b - e, LEAF_Y1, 1.975, 0.04); bar(a + e, b - e, 0.5, LEAF_Y0, 0.04); bar(a + e, b - e, 0.06, 0.15, 0.04); bar(a + e + 0.05, b - e - 0.05, 0.19, 0.46, 0.03); }
    }
    let m = s.mat(Mat::new(Prog::Timber).rough(0.55).color(hex(0x7a431f))); s.add("orosi-timber", Geo::merge(parts), m).place = M4::move_to(0.0, 0.0, -WIN_Y + 0.012);
}

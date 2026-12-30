// The beams of coloured light in the air: seven sheets behind each window along the sun (beams.js).
use super::light::SUN; use crate::geo::*; use crate::layout::*; use crate::math::*; use crate::scene::*;
pub fn build(s: &mut Scene) {
    let sun = SUN(); let l = hypot(sun[0], sun[2]); let q = mul(sun, -9.0 / l); let mut g = Geo::default();
    for x in bay_x() { for k in 0..7 { let u = x + ((k as f64 + 0.5) / 7.0 - 0.5) * (WIN_W - 0.1); let z = -WIN_Y + 0.02; let p = [[u, 0.0, z], [u, WIN_CROWN, z], [u + q[0], WIN_CROWN + q[1], z + q[2]], [u + q[0], q[1], z + q[2]]]; for i in [0, 1, 2, 0, 2, 3] { g.pos.extend(p[i].map(|v: f64| v as f32)); } } }
    let mut m = Mat::new(Prog::Beam).two(); m.blend = Blend::Add; let m = s.mat(m); let b = s.add("beams", g, m); b.order = 3; b.cull = false;
}

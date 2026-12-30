// The seven coloured windows (windows.js): the glass seen from inside and from outside, the two leaves that stand open, the glare round each.
use crate::geo::*; use crate::layout::*; use crate::math::*; use crate::scene::*;
pub fn build(s: &mut Scene) {
    let vd = 1.99 / WIN_CROWN; let bays = bay_x();
    let pane = |i: usize, flip: bool, u0: f64, u1: f64, v0: f64, v1: f64| { let mut g = plane(WIN_W * (u1 - u0), WIN_CROWN * (v1 - v0)); for q in g.uv.chunks_exact_mut(2) { let u = u0 + q[0] as f64 * (u1 - u0); q[0] = ((if flip { 1.0 - u } else { u } + i as f64) / 7.0) as f32; q[1] = (v0 + q[1] as f64 * (v1 - v0)) as f32; } g.shift(WIN_W * ((u0 + u1) / 2.0 - 0.5), WIN_CROWN * (v0 + v1) / 2.0, 0.0) };
    let panes = |flip: bool| (0..7).map(|i| pane(i, flip, 0.0, 1.0, if i == 3 { vd } else { 0.0 }, 1.0)).collect::<Vec<_>>();
    let inside = s.mat(Mat::new(Prog::GlassIn).map(Sheet::Look).two()); let outside = s.mat(Mat::new(Prog::GlassOut).rough(0.55).map(Sheet::Look));
    s.add("orosi-inside", Geo::merge(panes(false).into_iter().enumerate().map(|(i, p)| p.shift(bays[i], 0.0, -WIN_Y + 0.01)).collect()), inside);
    s.add("orosi-outside", Geo::merge(panes(true).into_iter().enumerate().map(|(i, p)| p.turn_y(PI).shift(bays[i], 0.0, -WIN_Y - 0.03)).collect()), outside);
    s.add("orosi-open-leaves", Geo::merge([-1.0, 1.0].into_iter().enumerate().map(|(h, q)| pane(3, false, h as f64 * 0.5, h as f64 * 0.5 + 0.5, 0.0, vd).shift(-q * WIN_W / 2.0, 0.0, 0.0).turn_y(q * 1.22).shift(bays[3] + q * WIN_W / 2.0, 0.0, -WIN_Y + 0.02)).collect()), inside);
    let mut m = Mat::new(Prog::Halo).color(hex(0xffe9d0)).map(Sheet::Halo); m.blend = Blend::Add; let m = s.mat(m); s.add("orosi-glare", Geo::merge(bays.iter().map(|&x| plane(4.6, 6.0).shift(x, 2.15, -WALL_Y + 0.04)).collect()), m).order = 2;
    super::timber::build(s);
}

// The tiled floor, the stone thresholds and the wooden sills under the windows (floor.js).
use crate::geo::*; use crate::layout::*; use crate::math::*; use crate::scene::*;
pub fn build(s: &mut Scene) {
    let mut f = Mat::new(Prog::Floor).rough(0.5).map(Sheet::Floor); f.uv = [2.0 * END_X / 1.2, (2.0 * WALL_Y + 0.8) / 1.2]; let f = s.mat(f);
    let m = s.add("floor", plane(2.0 * END_X, 2.0 * WALL_Y + 0.8), f); m.place = M4::rot_x(-PI / 2.0); m.order = -1;
    let stone = s.mat(Mat::new(Prog::Plain).rough(0.7).color(hex(0x4a4038))); s.add("sills", Geo::merge(bay_x().iter().map(|&x| cuboid(RECESS_W, 0.03, T_WALL).shift(x, 0.0, -WALL_Y - T_WALL / 2.0)).collect()), stone).order = -1;
    let wood = s.mat(Mat::new(Prog::Plain).rough(0.6).color(hex(0x4a2c1a))); s.add("orosi-sills", Geo::merge(bay_x().iter().map(|&x| cuboid(WIN_W + 0.04, 0.12, 0.1).shift(x, 0.06, -WIN_Y + 0.03)).collect()), wood).order = -1;
}

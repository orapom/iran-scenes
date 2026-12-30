// The hall's shell: walls and vaults, and the mihrab's muqarnas (hall.js).
use super::{muqarnas, sculta::*}; use crate::layout::*; use crate::math::*; use crate::scene::*;
pub fn build(s: &mut Scene) {
    let v = s.mat(Mat::new(Prog::Vault).rough(0.5).map(Sheet::Band)); let m = s.add("vault", sculta("vault", Uv::Box, 1.0, 1.0, 0.35, 1.3), v); m.cast = true; m.order = 1;
    let w = s.mat(Mat::new(Prog::Wall).rough(0.8).map(Sheet::Brick)); s.add("walls", sculta("walls", Uv::Box, 1.0, 1.0, 0.4, 1.3), w).cast = true;
    let f = s.mat(Mat::new(Prog::Facet).rough(0.4).map(Sheet::Ground).two()); let frame = M4::basis([0., 0., -1.], [0., 1., 0.], [1., 0., 0.]).at(END_X + 0.01, 0.0, 0.0);   // (arch.js frameMatrix)
    s.add("muqarnas-mihrab", muqarnas::mihrab().apply(&frame), f).cast = true;
}

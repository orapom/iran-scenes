// The twelve spiral-fluted columns (columns.js): as cut near the eye, thinned beyond 9 m, the impost's relief in three steps; those behind the eye left out.
use super::sculta::*; use crate::geo::*; use crate::layout::*; use crate::math::*; use crate::scene::*;
const NEAR: f64 = 9.0; const FINE: f64 = 5.0; const FAR: f64 = 13.0;
#[derive(Clone, Copy, Default)]
struct At { x: f64, z: f64, turned: bool }
#[derive(Clone, Copy, PartialEq)]
enum When { Near, Far, Always, Fine, Middle }
#[derive(Default)]
pub struct Lod { at: Vec<At>, sets: Vec<(usize, Vec<At>, When)>, last: Vec<u8> }

fn mirrored(g: &Geo) -> Geo {
    let mut m = g.clone().scale(-1.0, 1.0, 1.0); for (a, n) in [(&mut m.pos, 3), (&mut m.nor, 3), (&mut m.uv, 2), (&mut m.col, 3)] { for t in a.chunks_exact_mut(n * 3) { for c in 0..n { t.swap(n + c, 2 * n + c); } } } m
}
fn groove(g: &mut Geo) { for i in 0..g.count() { let p = g.p(i); let t = ((hypot(p[0], p[2]) - 0.247) / 0.022).clamp(0.0, 1.0); let k = 0.72 + 0.28 * t.sqrt(); for c in &mut g.col[i * 3..i * 3 + 3] { *c = (*c as f64 * k) as f32; } } }
pub fn build(s: &mut Scene) {
    let mat = s.mat(Mat::new(Prog::Stone).rough(0.78).color(hex(0xf1efeb)).map(Sheet::Stone)); let at: Vec<At> = col_x().iter().enumerate().flat_map(|(i, &x)| [At { x, z: -ROWS, turned: i % 2 == 1 }, At { x, z: ROWS, turned: i % 2 == 0 }]).collect();
    let mut lod = Lod { at: at.clone(), ..Default::default() };
    let mut mk = |s: &mut Scene, name, g: Geo, list: Vec<At>, when| { let m = s.add(name, g, mat); m.cast = true; m.cull = false; m.order = -2; m.many = list.iter().map(|p| M4::move_to(p.x, 0.0, p.z)).collect(); lod.sets.push((s.meshes.len() - 1, list, when)); };
    let round = |n: &str, shaft: bool| { let mut g = sculta(n, Uv::Round, 0.8, 2.0, if shaft { 0.6 } else { 0.3 }, 1.0); if shaft { groove(&mut g); } g }; let of = |t: bool| at.iter().copied().filter(|p| p.turned == t).collect::<Vec<_>>();
    for (n, when) in [(["shaft", "foot", "neck", "bell", "column-shaft", "column-shaft-mirrored", "column-capital"], When::Near), (["far_shaft", "far_foot", "far_neck", "far_bell", "column-shaft-far", "column-shaft-mirrored-far", "column-capital-far"], When::Far)] {
        let g = round(n[0], true); let m = mirrored(&g); mk(s, n[4], g, of(false), when); mk(s, n[5], m, of(true), when); mk(s, n[6], Geo::merge(n[1..4].iter().map(|k| round(k, false)).collect()), at.clone(), when);
    }
    let flat = |n: &str| sculta(n, Uv::Box, 0.8, 2.0, 0.42, 1.0); mk(s, "column-impost", flat("impost"), at.clone(), When::Always); mk(s, "column-relief", flat("relief"), at.clone(), When::Fine); mk(s, "column-relief-far", flat("far_relief"), at.clone(), When::Middle);
    s.columns = lod;   // (all stand till the first picture)
}
// which columns stand in which fineness for this eye; true if something changed (then the places are sent anew)
pub fn levels(s: &mut Scene, eye: V3, fwd: Option<V3>) -> bool {
    let d = |p: &At| hypot(p.x - eye[0], p.z - eye[2]); let behind = |p: &At| fwd.is_some_and(|f| f[1].abs() < 0.6 && (p.x - eye[0]) * f[0] + (p.z - eye[2]) * f[2] < -0.8);
    let key: Vec<u8> = s.columns.at.iter().map(|p| if behind(p) { 3 } else if d(p) < FINE { 2 } else if d(p) < NEAR { 1 } else if d(p) < FAR { 4 } else { 0 }).collect(); if key == s.columns.last { return false; } s.columns.last = key;
    for (i, list, when) in &s.columns.sets { let m = &mut s.meshes[*i]; m.many.clear(); for p in list { let q = d(p); let on = match when { When::Near => q < NEAR, When::Far => q >= NEAR, When::Always => true, When::Fine => q < FINE, When::Middle => q >= FINE && q < FAR }; if on && !behind(p) { m.many.push(M4::move_to(p.x, 0.0, p.z)); } } m.shown = !m.many.is_empty(); } true
}

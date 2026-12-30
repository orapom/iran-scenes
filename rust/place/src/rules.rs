// What the shrine of Imam Reza does as the eye moves, that is no matter of one surface: src/scenes/imam-reza-shrine.js, update().
use crate::math::*;
pub struct Now { pub near: f64, pub far: f64, pub fog: f64, pub mid: V3, pub half: f64, pub mirror: bool, pub indoors: bool }
pub const SHADE: (f64, f64, f64, f64) = (-8.0, 44.0, 0.27, 60.0);   // the light's box from here to there, its bias in metres, how far back it stands
fn js_round(x: f64) -> f64 { (x + 0.5).floor() }
pub fn now(e: V3) -> Now {
    let court = |x0: f64, x1: f64, z0: f64, z1: f64| hypot((x0 - e[0]).max(0.0).max(e[0] - x1), (z0 - e[2]).max(0.0).max(e[2] - z1)) < 1.0;
    let k = ((e[1] - 15.0) / 60.0).clamp(0.0, 1.0);
    Now { near: (e[1] * 0.03).clamp(0.12, 4.0), far: 5000.0, fog: 0.0011 + (0.0007 - 0.0011) * k, mid: [js_round(e[0] / 30.0) * 30.0, 8.0, js_round((e[2] - 20.0) / 30.0) * 30.0], half: if e[1] > 40.0 { 260.0 } else { 72.0 }, mirror: court(-52.25, 52.25, 0.0, 64.0) && e[1] < 12.0, indoors: e[1] < 12.0 }
}

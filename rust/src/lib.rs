// The prayer hall of the Nasir al-Mulk Mosque, made and drawn by Rust (see README.md). What the page calls is in this file.
mod draw; mod geo; mod gl; mod layout; mod math; mod paint; mod parts; mod scene; mod sheets; mod walk;
use scene::Scene;
use std::cell::RefCell;
struct Hall { scene: Scene, r: draw::Renderer, walk: walk::Walk }
thread_local! { static S: RefCell<Scene> = RefCell::new(Scene::default()); static H: RefCell<Hall> = RefCell::new(Hall { scene: Scene::default(), r: Default::default(), walk: walk::Walk::new() }); }
const PARTS: [fn(&mut Scene); 8] = [parts::furnishings::build, parts::hall::build, parts::columns::build, parts::floor::build, parts::rugs::build, parts::windows::build, parts::beams::build, parts::lamps::build];
fn hall<T>(f: impl FnOnce(&mut Hall) -> T) -> T { H.with(|h| f(&mut h.borrow_mut())) }

// ---- the hall, in the order the page calls: shaders, then part after part, then pictures
#[no_mangle] pub extern "C" fn shaders() { hall(|h| h.r.shaders()) }
#[no_mangle] pub extern "C" fn shaders_left() -> usize { hall(|h| h.r.shaders_left()) }
#[no_mangle] pub extern "C" fn parts() -> usize { PARTS.len() }
#[no_mangle] pub extern "C" fn make(i: usize) { hall(|h| { let n = h.scene.meshes.len(); PARTS[i](&mut h.scene); for m in &mut h.scene.meshes[n..] { h.r.send(m); } }) }
#[no_mangle] pub extern "C" fn picture(ex: f64, ey: f64, ez: f64, dx: f64, dy: f64, dz: f64, fov: f64, w: i32, h_: i32, night: f64) { hall(|h| h.r.draw(&mut h.scene, [ex, ey, ez], math::norm([dx, dy, dz]), fov, w, h_, night)) }
#[no_mangle] pub extern "C" fn drawn() -> u32 { hall(|h| h.r.drawn) }
#[no_mangle] pub extern "C" fn triangles() -> u32 { hall(|h| h.r.triangles) }
#[no_mangle] pub extern "C" fn walk_from(x: f64, y: f64, z: f64, yaw: f64, pitch: f64, fly: i32) { hall(|h| { h.walk.at = [x, y, z]; h.walk.yaw = yaw; h.walk.pitch = pitch; h.walk.fly = fly != 0; }) }
#[no_mangle] pub extern "C" fn walk_step(dt: f64, ahead: f64, aside: f64, up: f64, fast: i32, turn: f64, tilt: f64) { hall(|h| h.walk.step(dt, ahead, aside, up, fast != 0, turn, tilt)) }
#[no_mangle] pub extern "C" fn walk_get(i: usize) -> f64 { hall(|h| { let d = h.walk.dir(); match i { 0..=2 => h.walk.at[i], 3..=5 => d[i - 3], 6 => h.walk.yaw, _ => h.walk.pitch } }) }

// ---- for the proof (tools/rust/prove.mjs)
pub fn build() -> Scene { let mut s = Scene::default(); for p in PARTS { p(&mut s); } s }
#[no_mangle] pub extern "C" fn prove_make() -> usize { let s = build(); let n = s.meshes.len(); S.with(|c| *c.borrow_mut() = s); n }
#[no_mangle] pub extern "C" fn prove_ptr(i: usize, k: u32) -> *const u8 { S.with(|c| { let s = c.borrow(); let g = &s.meshes[i].geo; match k { 0 => g.pos.as_ptr() as _, 1 => g.nor.as_ptr() as _, 2 => g.uv.as_ptr() as _, 3 => g.col.as_ptr() as _, 4 => g.col4.as_ptr() as _, 5 => g.edge.as_ptr() as _, 6 => g.tile.as_ptr() as _, 7 => g.rho.as_ptr() as _, 8 => g.idx.as_ptr() as _, _ => s.meshes[i].name.as_ptr() } }) }
#[no_mangle] pub extern "C" fn prove_len(i: usize, k: u32) -> usize { S.with(|c| { let s = c.borrow(); let g = &s.meshes[i].geo; match k { 0 => g.pos.len(), 1 => g.nor.len(), 2 => g.uv.len(), 3 => g.col.len(), 4 => g.col4.len(), 5 => g.edge.len(), 6 => g.tile.len(), 7 => g.rho.len(), 8 => g.idx.len(), _ => s.meshes[i].name.len() } }) }
thread_local! { static P: RefCell<(i32, i32, Vec<u8>)> = const { RefCell::new((0, 0, Vec::new())) }; }
// ---- the sheets: painted one at a time, by the page or by a worker with a module of its own
#[no_mangle] pub extern "C" fn paint(i: usize, flip: i32) -> *const u8 { let p = sheets::draw(scene::Sheet::of(i)); let (w, h) = (p.w, p.h); let d = p.done(flip != 0); P.with(|c| { *c.borrow_mut() = (w, h, d); c.borrow().2.as_ptr() }) }
#[no_mangle] pub extern "C" fn paint_w() -> i32 { P.with(|c| c.borrow().0) }
#[no_mangle] pub extern "C" fn paint_h() -> i32 { P.with(|c| c.borrow().1) }
#[no_mangle] pub extern "C" fn paint_free() { P.with(|c| *c.borrow_mut() = (0, 0, vec![])) }
#[no_mangle] pub extern "C" fn sheets() -> usize { scene::SHEETS }
#[no_mangle] pub extern "C" fn tiled(i: usize) -> i32 { sheets::tiled(scene::Sheet::of(i)) as i32 }
// the map of the pools' colour, from the light sheet just painted (not flipped)
#[no_mangle] pub extern "C" fn pools() -> *const u8 { P.with(|c| { let (px, w, h) = { let q = c.borrow(); parts::light::bounce(&q.2, q.0 as usize, q.1 as usize) }; *c.borrow_mut() = (w as i32, h as i32, px); c.borrow().2.as_ptr() }) }

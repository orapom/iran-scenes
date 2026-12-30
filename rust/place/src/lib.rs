// Plays a place that tools/carry wrote down (README.md). What the page and its workers call is in this file; a worker has a module of its own and only unpacks and paints.
mod crowd; mod gl; mod lzma; mod orders; mod play; mod read; mod rules; mod stuff; mod table; mod walk;
#[path = "../../src/math.rs"] #[allow(dead_code)] mod math;
#[path = "../../src/noise.rs"] mod noise;
#[path = "../../src/paint.rs"] #[allow(dead_code)] mod paint;
use std::cell::RefCell;
struct All { p: play::Play, w: walk::Walk, sheets: Option<orders::Sheets>, out: Vec<u8>, size: (i32, i32) }
thread_local! { static A: RefCell<All> = RefCell::new(All { p: Default::default(), w: walk::Walk::new(), sheets: None, out: vec![], size: (0, 0) }); static IN: RefCell<Vec<u8>> = const { RefCell::new(vec![]) }; }
fn all<T>(f: impl FnOnce(&mut All) -> T) -> T { A.with(|a| f(&mut a.borrow_mut())) }
fn given() -> Vec<u8> { IN.with(|i| std::mem::take(&mut *i.borrow_mut())) }
// room for a file handed over
#[no_mangle] pub extern "C" fn room(n: usize) -> *mut u8 { IN.with(|i| { let mut v = i.borrow_mut(); *v = vec![0; n]; v.as_mut_ptr() }) }
#[no_mangle] pub extern "C" fn table(small: i32) { std::panic::set_hook(Box::new(|i| { let s = i.to_string(); unsafe { gl::say(s.as_ptr(), s.len()) } })); let b = given(); all(|a| a.p = play::Play::new(table::Table::read(&b), small != 0)) }
// ---- a worker's errands (the page does them itself when there are no workers)
#[no_mangle] pub extern "C" fn part(p: usize) -> *const u8 { let b = given(); all(|a| { a.out = a.p.t.part(p, &b); a.out.as_ptr() }) }
#[no_mangle] pub extern "C" fn part_len() -> usize { all(|a| a.out.len()) }
#[no_mangle] pub extern "C" fn paint() -> usize { let b = given(); all(|a| { let s = orders::Sheets::paint(&lzma::unpack(&b)); let n = s.len(); a.sheets = Some(s); n }) }
#[no_mangle] pub extern "C" fn painted(pack: usize, i: usize) -> *const u8 { all(|a| { let k = a.p.t.packs[pack][i]; let f = a.p.t.texs[k].flags; let (w, h, d) = a.sheets.as_ref().unwrap().out(i, f & 2 != 0, f & 4 != 0); a.size = (w, h); a.out = d; a.out.as_ptr() }) }
// (for the proof, tools/carry/match.mjs: orders not packed, a sheet by its number in them)
#[no_mangle] pub extern "C" fn paint_bare() -> usize { let b = given(); all(|a| { let s = orders::Sheets::paint(&b); let n = s.len(); a.sheets = Some(s); n }) }
#[no_mangle] pub extern "C" fn painted_bare(i: usize) -> *const u8 { all(|a| { let (w, h, d) = a.sheets.as_ref().unwrap().out(i, false, false); a.size = (w, h); a.out = d; a.out.as_ptr() }) }
#[no_mangle] pub extern "C" fn width() -> i32 { all(|a| a.size.0) }
#[no_mangle] pub extern "C" fn height() -> i32 { all(|a| a.size.1) }
#[no_mangle] pub extern "C" fn done() { all(|a| { a.sheets = None; a.out = vec![]; }) }
// ---- the table, as the page needs it
#[no_mangle] pub extern "C" fn parts() -> usize { all(|a| a.p.t.parts.len()) }
#[no_mangle] pub extern "C" fn part_name(i: usize) -> *const u8 { all(|a| { a.out = a.p.t.parts[i].clone().into_bytes(); a.out.as_ptr() }) }
#[no_mangle] pub extern "C" fn sheet_no(pack: usize, i: usize) -> usize { all(|a| a.p.t.packs[pack][i]) }
#[no_mangle] pub extern "C" fn sheet_get(k: usize, f: i32) -> i32 { all(|a| { let t = &a.p.t.texs[k]; match f { 0 => t.w, 1 => t.h, 2 => t.ifmt as i32, 3 => t.flags as i32, i => t.par[i as usize - 4] } }) }
// ---- the pictures
#[no_mangle] pub extern "C" fn prepare(x: f64, y: f64, z: f64, dx: f64, dy: f64, dz: f64, fov: f64, aspect: f64, hour: usize) -> u32 { all(|a| a.p.prepare([x, y, z], math::norm([dx, dy, dz]), fov, aspect, hour)) }
#[no_mangle] pub extern "C" fn ask() -> i32 { all(|a| if a.p.ask.is_empty() { -1 } else { let (k, i) = a.p.ask.remove(0); (i as i32) << 1 | k as i32 }) }   // the next file wanted: twice its number, and 1 for sheets; -1: none
#[no_mangle] pub extern "C" fn part_here(i: usize) { all(|a| a.p.part_here(i)) }
#[no_mangle] pub extern "C" fn send(i: usize, most: usize) -> i32 { all(|a| a.p.send(i, most) as i32) }
#[no_mangle] pub extern "C" fn sheet_here(k: usize) { all(|a| a.p.sheet_here(k)) }
#[no_mangle] pub extern "C" fn let_go(age: f64) -> i32 { all(|a| a.p.let_go(age) as i32) }
#[no_mangle] pub extern "C" fn idle() { all(|a| a.p.idle()) }
#[no_mangle] pub extern "C" fn picture(ex: f64, ey: f64, ez: f64, dx: f64, dy: f64, dz: f64, fov: f64, w: i32, h: i32, hour: usize, ms: f64) { all(|a| a.p.picture([ex, ey, ez], math::norm([dx, dy, dz]), fov, w, h, hour, ms)) }
#[no_mangle] pub extern "C" fn told(i: i32) -> f64 { all(|a| match i { 0 => a.p.drawn as f64, 1 => a.p.triangles as f64, 2 => a.p.waits as f64, 3..=5 => a.p.t.view.0[i as usize - 3], 6..=8 => a.p.t.view.1[i as usize - 6], _ => a.p.t.view.2 }) }
#[no_mangle] pub extern "C" fn walk_from(x: f64, y: f64, z: f64, yaw: f64, pitch: f64, fly: i32) { all(|a| a.w.from([x, y, z], yaw, pitch, fly != 0)) }
#[no_mangle] pub extern "C" fn floor() { let b = given(); all(|a| a.w.floor = Some(walk::Floor::read(&lzma::unpack(&b)))) }
#[no_mangle] pub extern "C" fn walk_step(dt: f64, ahead: f64, aside: f64, up: f64, fast: i32, turn: f64, tilt: f64) { all(|a| a.w.step(dt, ahead, aside, up, fast != 0, turn, tilt)) }
#[no_mangle] pub extern "C" fn walk_get(i: usize) -> f64 { all(|a| { let d = a.w.dir(); match i { 0..=2 => a.w.at[i], 3..=5 => d[i - 3], 6 => a.w.yaw, _ => a.w.pitch } }) }

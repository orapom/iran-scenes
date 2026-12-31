// Orders to a scene's canvases in (tools/cook/painted.mjs), its sheets out: room(n) gives where to put them, paint() paints and says how many there are, painted_bare(i), width() and height() give one (four bytes a point, not multiplied, first row first), done() lets all go.
#[path = "../../place/src/lzma.rs"] mod lzma; #[path = "../../place/src/orders.rs"] mod orders; #[path = "../../place/src/read.rs"] #[allow(dead_code)] mod read; #[path = "../../place/src/stuff.rs"] #[allow(dead_code)] mod stuff;
#[path = "../../src/math.rs"] #[allow(dead_code)] mod math; #[path = "../../src/noise.rs"] #[allow(dead_code)] mod noise; #[path = "../../src/paint.rs"] #[allow(dead_code)] mod paint;
use std::cell::RefCell;
#[derive(Default)] struct All { given: Vec<u8>, sheets: Option<orders::Sheets>, out: Vec<u8>, size: (i32, i32) }
thread_local! { static A: RefCell<All> = RefCell::default(); }
fn all<T>(f: impl FnOnce(&mut All) -> T) -> T { A.with(|a| f(&mut a.borrow_mut())) }
#[no_mangle] pub extern "C" fn room(n: usize) -> *mut u8 { all(|a| { a.given = vec![0; n]; a.given.as_mut_ptr() }) }
#[no_mangle] pub extern "C" fn paint() -> usize { all(|a| { let b = std::mem::take(&mut a.given); let s = orders::Sheets::paint(&lzma::unpack(&b)); let n = s.len(); a.sheets = Some(s); n }) }
#[no_mangle] pub extern "C" fn painted_bare(i: usize) -> *const u8 { all(|a| { let (w, h, d) = a.sheets.as_ref().unwrap().out(i, false, false); a.size = (w, h); a.out = d; a.out.as_ptr() }) }
#[no_mangle] pub extern "C" fn width() -> i32 { all(|a| a.size.0) }
#[no_mangle] pub extern "C" fn height() -> i32 { all(|a| a.size.1) }
#[no_mangle] pub extern "C" fn done() { all(|a| { a.sheets = None; a.out = vec![]; }) }

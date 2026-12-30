// Unpacks what tools/carry/pack.py packed: a length, then a bare LZMA stream (lc 3, lp 0, pb 0).
struct Rc<'a> { s: &'a [u8], at: usize, range: u32, code: u32 }
impl<'a> Rc<'a> {
    #[inline(always)] fn norm(&mut self) { if self.range < 1 << 24 { self.range <<= 8; self.code = self.code << 8 | *self.s.get(self.at).unwrap_or(&0) as u32; self.at += 1; } }
    #[inline(always)] fn bit(&mut self, p: &mut u16) -> u32 { self.norm(); let b = (self.range >> 11) * *p as u32; if self.code < b { self.range = b; *p += (2048 - *p) >> 5; 0 } else { self.range -= b; self.code -= b; *p -= *p >> 5; 1 } }
    fn straight(&mut self, n: u32) -> u32 { let mut r = 0; for _ in 0..n { self.norm(); self.range >>= 1; let t = (self.code >= self.range) as u32; if t == 1 { self.code -= self.range; } r = r << 1 | t; } r }
    #[inline] fn tree(&mut self, p: &mut [u16], n: u32) -> u32 { let mut m = 1; for _ in 0..n { m = m << 1 | self.bit(&mut p[m as usize]); } m - (1 << n) }
    fn back(&mut self, p: &mut [u16], n: u32) -> u32 { let (mut m, mut r) = (1, 0); for i in 0..n { let b = self.bit(&mut p[m as usize]); m = m << 1 | b; r |= b << i; } r }
}
struct Len { c: [u16; 2], low: [u16; 8], mid: [u16; 8], high: [u16; 256] }
impl Len { fn new() -> Len { Len { c: [1024; 2], low: [1024; 8], mid: [1024; 8], high: [1024; 256] } } fn get(&mut self, r: &mut Rc) -> usize { (if r.bit(&mut self.c[0]) == 0 { r.tree(&mut self.low, 3) } else if r.bit(&mut self.c[1]) == 0 { 8 + r.tree(&mut self.mid, 3) } else { 16 + r.tree(&mut self.high, 8) }) as usize + 2 } }
pub fn unpack(s: &[u8]) -> Vec<u8> {
    let n = u32::from_le_bytes([s[0], s[1], s[2], s[3]]) as usize; let mut o = vec![0u8; n]; let mut r = Rc { s: &s[4..], at: 5, range: u32::MAX, code: u32::from_be_bytes([s[5], s[6], s[7], s[8]]) };
    let mut lit = vec![1024u16; 0x300 << 3]; let (mut is_match, mut is_rep, mut g0, mut g1, mut g2, mut long) = ([1024u16; 12], [1024u16; 12], [1024u16; 12], [1024u16; 12], [1024u16; 12], [1024u16; 12]); let mut slot = [[1024u16; 64]; 4]; let mut special = [1024u16; 128]; let mut align = [1024u16; 16]; let (mut len, mut rlen) = (Len::new(), Len::new());
    let (mut at, mut st) = (0usize, 0usize); let mut rep = [0usize; 4];
    while at < n {
        if r.bit(&mut is_match[st]) == 0 {
            let prev = if at > 0 { o[at - 1] } else { 0 }; let p = &mut lit[0x300 * (prev >> 5) as usize..][..0x300]; let mut sym = 1usize;
            if st >= 7 { let mut m = o[at - rep[0] - 1] as usize; while sym < 0x100 { let mb = m >> 7 & 1; m <<= 1; let b = r.bit(&mut p[((1 + mb) << 8) + sym]) as usize; sym = sym << 1 | b; if mb != b { break; } } }
            while sym < 0x100 { sym = sym << 1 | r.bit(&mut p[sym]) as usize; } o[at] = sym as u8; at += 1; st = if st < 4 { 0 } else if st < 10 { st - 3 } else { st - 6 }; continue;
        }
        let l; if r.bit(&mut is_rep[st]) == 0 {
            rep = [rep[0], rep[0], rep[1], rep[2]]; l = len.get(&mut r); st = if st < 7 { 7 } else { 10 }; let sl = r.tree(&mut slot[(l - 2).min(3)], 6);
            rep[0] = if sl < 4 { sl as usize } else { let k = (sl >> 1) - 1; let mut d = (2 | sl & 1) << k; if sl < 14 { let base = (d - sl) as usize; d += r.back(&mut special[base..], k); } else { d = d.wrapping_add(r.straight(k - 4) << 4); d = d.wrapping_add(r.back(&mut align, 4)); } d as usize }; if rep[0] == u32::MAX as usize { break; }
        } else {
            if r.bit(&mut g0[st]) == 0 { if r.bit(&mut long[st]) == 0 { st = if st < 7 { 9 } else { 11 }; o[at] = o[at - rep[0] - 1]; at += 1; continue; } }
            else if r.bit(&mut g1[st]) == 0 { rep = [rep[1], rep[0], rep[2], rep[3]]; } else if r.bit(&mut g2[st]) == 0 { rep = [rep[2], rep[0], rep[1], rep[3]]; } else { rep = [rep[3], rep[0], rep[1], rep[2]]; }
            l = rlen.get(&mut r); st = if st < 7 { 8 } else { 11 };
        }
        let d = rep[0] + 1; let l = l.min(n - at); if d >= l { o.copy_within(at - d..at - d + l, at); } else { for i in at..at + l { o[i] = o[i - d]; } } at += l;
    } o
}

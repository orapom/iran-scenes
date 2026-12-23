// The visitors' board by the madrasa's NW wall (f033): green, on two legs, its own words as they stand on it (without the agency's mark).
import { BoxGeometry, CanvasTexture, Group, Mesh, MeshStandardMaterial, PlaneGeometry, SRGBColorSpace } from 'three';

export const meta = {
  id: 'bishapur/madrasa-board', name: { fa: 'تابلوی راهنمای مدرسه', en: 'Information board at the madrasa' },
  kind: 'prop', place: 'bishapur', made: 'code',
  size: { w: 2.2, d: 0.1, h: 1.75 },
  sources: ['f033', 'places/bishapur/NOTES.md#round-the-palace'],
  budget: { tris: 60 },
};
const TITLE = 'مسجد یا مدرسه دوره اسلامی', TEXT = ['تاریخ بنیاد مدرسه مکشوفه که طرح آن با بناهای دوره آل بویه نیز تطبیق مینماید .', 'کتیبه های موجود بر روی پایه ستونها است که کمک شایانی به تاریخ گذاری این', 'بنای اسلامی مینماید . پایه ستونهای سنگی با کتیبه های قرآنی آمیخته با نقش', 'گل و گیاه و رنگهای الوانی که در نقاشیهای ایوان شمالی بکار رفته است', 'روحانیت خاصی به این مکان میداده است .'];
export function build() {
  const G = new Group(), c = document.createElement('canvas'); c.width = 1024; c.height = 442; const k = c.getContext('2d');
  k.fillStyle = '#2f6d4c'; k.fillRect(0, 0, 1024, 442); k.strokeStyle = '#e9ead8'; k.lineWidth = 5; k.strokeRect(14, 14, 996, 414); k.fillStyle = '#f1f0e2'; k.direction = 'rtl'; k.textAlign = 'center';
  k.font = 'bold 50px Vazirmatn, Tahoma, sans-serif'; k.fillText(TITLE, 512, 84, 940); k.font = '34px Vazirmatn, Tahoma, sans-serif'; TEXT.forEach((t, i) => k.fillText(t, 512, 154 + i * 60, 950));
  for (let i = 0; i < 260; i++) { k.fillStyle = `rgba(${i % 3 ? '205,190,150' : '30,40,30'},${0.04 + (i * 7 % 10) / 130})`; k.fillRect((i * 397) % 1024, (i * 211) % 442, 2 + i % 9, 2 + i % 5); }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8;
  const steel = new MeshStandardMaterial({ color: 0x5d6660, roughness: 0.7, metalness: 0.2 }), box = (w, h, d, x, y, z) => { const m = new Mesh(new BoxGeometry(w, h, d), steel); m.position.set(x, y, z); m.castShadow = true; G.add(m); };
  box(2.2, 0.95, 0.03, 0, 1.28, 0); for (const s of [-1, 1]) box(0.06, 1.9, 0.06, s * 0.85, 0.72, -0.05);
  const f = new Mesh(new PlaneGeometry(2.18, 0.93), new MeshStandardMaterial({ map: t, roughness: 0.6 })); f.position.set(0, 1.28, 0.017); f.receiveShadow = true; G.add(f); G.name = 'madrasa-board'; return G;
}

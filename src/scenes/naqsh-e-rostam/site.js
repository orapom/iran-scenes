// The layout of Naqsh-e Rostam in scene metres, from the published survey (plan, elevations), the map and the photos
// (NOTES.md). x runs along the cliff to the right as seen from the plaza (72 degrees true), y up from the plaza, z out
// from the cliff toward the camera (162 degrees true). Places on the cliff are given by s, the way along its foot
// (path.js), and y; the world position of each tomb and panel is worked out from the rock there (rock.js).
import { at } from './path.js';

export const REG = { low: 6.8, mid: 7.7, top: 8.5, wTop: 10.9, wMid: 18.72, antae: 1.46, colStep: 3.16 };

// left to right: Darius II, Artaxerxes I, Darius I, Xerxes I (on the spur beyond the inner corner).
// y: the bottom edge of the blank lower register; cut: how far the raw rock stands forward of the top register's face
export const TOMBS = [
  { id: 'darius2', name: { fa: 'آرامگاه داریوش دوم', en: 'Tomb of Darius II' }, s: -44, y: 9.4, wear: 1.0, cut: 2.2 },
  { id: 'artaxerxes1', name: { fa: 'آرامگاه اردشیر یکم', en: 'Tomb of Artaxerxes I' }, s: 0, y: 9.6, wear: 0.9, cut: 3.4 },
  { id: 'darius1', name: { fa: 'آرامگاه داریوش بزرگ', en: 'Tomb of Darius the Great' }, s: 48, y: 8.8, wear: 0.8, cut: 2.2 },
  { id: 'xerxes1', name: { fa: 'آرامگاه خشایارشا', en: 'Tomb of Xerxes I' }, s: 158, y: 9.2, wear: 0.75, cut: 2.4, scaffold: true },
];
for (const t of TOMBS) { const p = at(t.s); t.rot = p.r; t.x = p.x; t.z = p.z; }

// Ka'ba-ye Zartosht: 46 m out from the face opposite Darius II; its door and stair on the side to the cliff.
// 12.5 m of tower on a 1.62 m three-stepped base; the pit floor 3 m under today's ground
export const KABA = { x: -46, z: 47, rot: 0, side: 7.3, h: 12.5, base: 1.62, pit: { w: 26, d: 25, depth: 3.0 } };

// Sasanian panels (s of the centre, width, height, bottom y, recess depth), sizes from the report
export const PANELS = [
  { id: 'ardashir', name: { fa: 'تاج‌ستانی اردشیر بابکان', en: 'Investiture of Ardashir I' }, s: -211, w: 6.6, h: 4.2, y: 1.0, d: 0.8 },
  { id: 'bahram2', name: { fa: 'بهرام دوم و درباریان', en: 'Bahram II and his court' }, s: -199, w: 5.0, h: 2.5, y: 1.6, d: 0.6 },
  { id: 'joust9', name: { fa: 'نبرد سواران زیر آرامگاه داریوش دوم', en: 'Joust below the tomb of Darius II' }, s: -45, w: 7.6, h: 3.0, y: 0.7, d: 0.5 },
  { id: 'hormizd2', name: { fa: 'نبرد هرمز دوم', en: 'Joust of Hormizd II' }, s: -3, w: 8.4, h: 4.1, y: 0.4, d: 0.6 },
  { id: 'shapur1', name: { fa: 'پیروزی شاپور یکم', en: 'Triumph of Shapur I' }, s: 27, w: 11.0, h: 5.4, y: 1.7, d: 0.9, niche: [0.59, 0.75, 1.0] },
  { id: 'bahram2b', name: { fa: 'دو نبرد سواران زیر آرامگاه داریوش بزرگ', en: 'Two jousts below the tomb of Darius the Great' }, s: 47.5, w: 7.0, h: 6.2, y: 0.8, d: 0.8 },
  { id: 'narseh', name: { fa: 'تاج‌ستانی نرسه', en: 'Investiture of Narseh' }, s: 102, w: 5.75, h: 3.2, y: 0.6, d: 0.6 },
  { id: 'blank', name: { fa: 'قاب خالی', en: 'The blank panel' }, s: 111.5, w: 10.4, h: 5.2, y: 1.0, d: 1.0 },
];
for (const p of PANELS) { const q = at(p.s); p.rot = q.r; p.x = q.x; p.z = q.z; }

export const CAM = { x: 18, y: 11.5, z: 196, lookX: 25, lookY: 25, lookZ: 0, fov: 48 };

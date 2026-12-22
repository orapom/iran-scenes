// The one word on the roundels between the arches, as the photos show it: the name of God, "الله" (arcades-05, both the
// expansion's gilded roundels and the Ottoman arcade's stone ones; the small line beside it there is not clear enough to
// copy and is left out). Drawn from a fixed outline, so it looks the same on every device. The outline is shaped from the
// Amiri Bold letters that src/scenes/imam-reza-shrine/fonts.js carries (SIL Open Font License 1.1, text there).
import { CanvasTexture, CircleGeometry, Mesh, MeshStandardMaterial, SRGBColorSpace } from 'three';

export const meta = {
  id: 'masjid-al-haram/sacred-name', name: { fa: 'ترنج نام خدا', en: 'Roundel with the name of God' }, kind: 'inscription',
  place: 'masjid-al-haram', made: 'code', size: { w: 2.1, d: 0.02, h: 2.1 }, sources: ['places/masjid-al-haram/notes/arcades.md'], budget: { tris: 48 },
};

const BOX = [46, -1099, 898, 14];
const NAME = 'M361 -121Q387 -119 394 -87Q398 -71 398 -55Q399 -39 395 -22Q388 10 363 13Q277 22 248 -67Q225 -38 207 -35Q112 -18 63 -54Q38 -73 50 -108Q69 -169 119 -211Q144 -232 170 -246Q196 -260 223 -268L222 -305Q222 -320 239 -355Q248 -374 254 -386Q261 -397 265 -403Q272 -415 285 -410Q298 -405 299 -398Q300 -394 300 -391Q300 -388 300 -387V-381Q300 -380 300 -378Q301 -375 301 -372Q301 -369 301 -352Q301 -334 302 -304Q303 -274 305 -246Q307 -219 310 -193Q316 -140 335 -127Q344 -121 361 -121ZM227 -190Q186 -175 163 -157Q172 -156 182 -155Q191 -154 201 -155Q212 -156 219 -157Q226 -158 230 -160Q229 -171 227 -190ZM598 -129Q625 -125 633 -90Q640 -57 634 -27Q628 4 621 8Q617 10 613 12Q609 14 606 14Q558 15 530 -11Q517 -24 504 -38Q492 -53 481 -70Q457 -19 431 -4Q405 12 363 13Q332 14 316 -20Q300 -55 310 -87Q321 -121 362 -121Q422 -121 441 -158Q440 -163 438 -174Q436 -184 434 -198L413 -311Q406 -346 402 -370Q397 -395 395 -409Q391 -437 401 -452L431 -498Q436 -505 445 -509Q465 -515 473 -483Q474 -479 478 -460Q481 -440 486 -407Q501 -307 514 -248Q528 -190 539 -171Q561 -134 598 -129ZM510 -769Q515 -796 531 -795Q550 -793 551 -773Q551 -772 550 -771Q550 -770 550 -768Q547 -715 530 -676Q509 -630 469 -627Q446 -626 425 -647Q418 -637 410 -628Q401 -620 390 -615Q361 -601 336 -611Q273 -638 319 -760Q328 -782 346 -776Q347 -776 348 -776Q348 -775 349 -775Q365 -767 359 -745Q358 -740 356 -735Q355 -730 354 -725Q349 -693 368 -690Q394 -687 412 -737Q414 -744 416 -751Q419 -758 421 -766Q427 -786 443 -785H444Q461 -781 459 -767V-764Q458 -760 458 -756Q457 -751 457 -747Q457 -722 473 -719H477Q501 -719 508 -757Q509 -760 510 -763Q510 -766 510 -769ZM333 -1085Q343 -1112 364 -1087Q460 -980 430 -813Q427 -798 417 -797Q398 -794 396 -813Q382 -916 320 -992Q309 -1006 314 -1021ZM626 -480 676 -245Q681 -218 684 -200Q688 -181 689 -170Q690 -159 690 -146Q690 -133 688 -119Q674 14 604 14Q563 13 540 -37Q517 -87 539 -113Q560 -138 593 -130Q604 -127 614 -129Q612 -145 606 -176Q599 -206 588 -252Q577 -298 568 -338Q559 -379 553 -413Q549 -446 583 -495Q590 -505 599 -507Q620 -510 626 -480ZM836 -692Q856 -735 862 -672L886 -428Q916 -100 872 -15Q862 3 853 0Q843 -3 844 -48Q845 -86 836 -174Q827 -261 809 -396L788 -562Q785 -583 794 -603Z';

// rings: [colour, outer radius 0..1] from the edge inward; then the letters, `size` of the disc's width
export function nameTexture(rings, ink, size = 0.6, S = 512) {
  const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), m = S / 2;
  g.fillStyle = rings[0][0]; g.fillRect(0, 0, S, S);
  for (const [f, r] of rings) { g.fillStyle = f; g.beginPath(); g.arc(m, m, r * m, 0, 7); g.fill(); }
  const [x0, y0, x1, y1] = BOX, k = size * S / Math.max(x1 - x0, y1 - y0);
  g.translate(m, m); g.scale(k, k); g.translate(-(x0 + x1) / 2, -(y0 + y1) / 2); g.fillStyle = ink; g.fill(new Path2D(NAME));
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t;
}
// as on the expansion (gold on white marble in a green ring: arcades-22, -23; the ring was gold when it was new, arcades-05) and on the Ottoman arcade (white on red stone in a black ring)
export const GILDED = [[['#1f8a72', 1], ['#e9e6de', 0.87]], '#cf9a35', 0.66];
export const STONE = [[['#1d1a19', 1], ['#dcd3c6', 0.86], ['#b0664a', 0.8]], '#efe6da', 0.6];

export function build() { return new Mesh(new CircleGeometry(1.05, 48), new MeshStandardMaterial({ map: nameTexture(...GILDED), roughness: 0.5 })); }

# Notes: measured facts and proportions

Each fact with its source. Inscriptions: the exact text and where it was confirmed (never invented).
"Build log 2026-12-15" is `briefs/2026-12-15-progress-before-refine.md`: measured from photo `refs/wm-01.jpg` at about
12 px/m at the arches, checked against the frontal photo `refs/pb-155456788.nhrpOm03.jpg` (photo measurement, not a
survey: medium confidence).

| Fact | Value | Source |
|---|---|---|
| Location | 34.3875, 47.1321 | `src/places.js`; English Wikipedia https://en.wikipedia.org/wiki/Taq-e_Bostan |
| Pond (pool) | OSM way 327309516, near 34.38697, 47.13191 | `docs/scenes/taq-e-bostan.md` §4 (via the site-eras log, OpenStreetMap) |
| Distance from Kermanshah centre | about 5 km | https://en.wikipedia.org/wiki/Taq-e_Bostan |
| Dates | AD 379–628, Sasanian; oldest relief (investiture of Ardashir II) 379–383; large iwan under Khosrow II (590–628) | `src/places.js`; https://en.wikipedia.org/wiki/Taq-e_Bostan ; https://www.livius.org/place/taq-e-bostan/taq-e-bostan-large-cave/ |
| National heritage list | no. 172, registered 15 Dey 1310 (1932) | https://fa.wikipedia.org/wiki/طاق_بستان ; https://en.wikipedia.org/wiki/Taq-e_Bostan |
| Big iwan, published size | 7.85 m wide, 11.90 m high, 7.65 m deep | https://fa.wikipedia.org/wiki/طاق_بستان (what the height includes is not stated; not checked against the scene) |
| Big iwan opening (photo) | 7.7 m wide × 8.8 m high (h/w 1.15; the frontal photo gives 1.23); springing at 4.95 m; pilaster band at 4.3 m | build log 2026-12-15; `SITE.big` in `src/scenes/taq-e-bostan/cliff.js` |
| Big iwan carved frame | 11.6 m wide × ~12.4 m high including stepped merlons of ~1.4 m | build log 2026-12-15 |
| Big iwan vault depth (scene) | 7.6 m | `SITE.big` (close to the 7.65 m published above) |
| Big iwan top | a stepped, crenellated flat top is real (keep it) | orchestrator check, `briefs/2026-12-16-later.md`, photo `refs/wm-10.jpg` |
| Small iwan opening | 6.0 m × 5.1 m; frame 7.4 × 6.3 m; springing 2.1 m; vault 3.8 m deep | build log 2026-12-15; `docs/scenes/taq-e-bostan.md` §4 |
| Small iwan position | front ~0.6–0.75 m forward of the big one; centres 9.8–9.9 m apart | build log 2026-12-15; `SITE.small` (z 0.75, x 9.9) |
| Small iwan surround | no square surround in the photos (the scene's must go) | outside review `reviews/2026-12-16-codex-codex.md`, photo `refs/itto-taqe-bostan-kermanshah.jpg`; confirmed by `briefs/2026-12-16-later.md` |
| Relief panel (photo) | 5.0 × 4.2–4.4 m including frame; base 0.55 m; centre 26 m right of the big iwan, 1.15 m forward | build log 2026-12-15; `docs/scenes/taq-e-bostan.md` §4 |
| Relief panel (published) | about 4.07 m wide × 3.9 m high | https://en.wikipedia.org/wiki/Taq-e_Bostan |
| Relief panel content | a prone figure lies beneath the standing figures | `reviews/2026-12-16-codex-codex.md`, photo `refs/itto-taq-bostan-rock-relief.jpg` |
| Pond extent (scene) | x −78…88, z 19…90, water at y = −0.42 | `SITE.pond` in `src/scenes/taq-e-bostan/cliff.js` |
| Plane trees | 19 and 27 m left of the big iwan, ~24 m tall | build log 2026-12-15 (scene: x −17.5 at 27 m, −26.5 at 29 m, a younger one at −36, 18 m) |
| Cliff ridge | peaks ~40 m above the arches, falls to the right; massif behind on the right | build log 2026-12-15 |
| Camera distance | ~87 m from the arches in the photo; 84 m in the scene | build log 2026-12-15 |
| Day colours (sRGB, sampled) | cliff lit #d6bea2, overcast #847162, shade #a59a94, left wall #666159; carved front #ac998d; iwan inside #393431…#49494d; massif #848489; grass #8fa55b / #4c5e41; tree #3d4632; water #48504b, dark reflections #142821 | `docs/scenes/taq-e-bostan.md` §4, sampled from the reference photos |
| Night colours (sRGB, sampled) | big iwan inside #eb923c, small iwan #fadb78, front #edcba1, cliff #535480…#7e8ab6, water #1e2c52, arch reflection #dc8a57, relief panel cool white | `docs/scenes/taq-e-bostan.md` §4, sampled from the night photos |
| Night lighting (review) | both vaults lit warm yellow, a softer cooler wash on the right (medium confidence) | `reviews/2026-12-16-codex-codex.md`, photo `refs/itto-taq-bostan-kermanshah-2022.jpg` |
| Small iwan inscriptions | Two Pahlavi inscriptions name the kings. English translation as given by the source, opening only: "This is the figure of Mazda-worshipping Lord Shapur, the king of kings of Iran and Aniran" (both open with the same words). Original Pahlavi text not recorded here. The scene shows no inscription text. | https://en.wikipedia.org/wiki/Taq-e_Bostan |

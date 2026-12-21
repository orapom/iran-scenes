# Notes: measured facts and proportions

Each fact with its source. Inscriptions: the exact text and where it was confirmed (never invented).
"Build log pass N" = the progress logs in `briefs/` (dated 2026-12-19 for passes 1-3, 2026-12-20 for passes 4-7 and
sculta; pass 7 is `briefs/2026-12-20-progress.md`). Photo names (c2, c5, c14 …) are files in `refs/` listed in SOURCES.md.
"D" is the diameter of the part being measured. Values marked "code" are the constants the scene uses.

## Layout and camera
| Fact | Value | Source |
|---|---|---|
| Courtyard size | 104.5 × 64.5 m, rectangular | build log pass 1 (from a site plan on a Persian web page); [Persian Wikipedia «صحن انقلاب»](https://fa.wikipedia.org/wiki/%D8%B5%D8%AD%D9%86_%D8%A7%D9%86%D9%82%D9%84%D8%A7%D8%A8); layout checked on aerial photo n20 |
| Location | 36.288 N, 59.6157 E | `src/places.js` |
| Camera (desktop) | x −1.4 m, eye 1.5 m, 47 m from the arcade face, pitch 19.5°, vertical lens 50° | code (`src/scenes/imam-reza-shrine.js`), build log pass 4 |
| Camera (phone) | 5.4 m west, 15 m back, yaw −0.13 rad, pitch +0.05 rad, lens 86° | code, build log pass 6 |
| Pass 1 photo set-up | focal ≈ 804 px, horizon at y 605, eye 1.7 m, iwan 57 m away (travel site day photo) | build log pass 1: measured |

## Pishtaq and gold iwan
| Fact | Value | Source |
|---|---|---|
| Pishtaq | 15.6 m wide × 21.4 m high, face 1 m proud of the arcade | build log pass 1: measured from the travel site's day photo at 41 px/m; rechecked on c2 in pass 7 (within 5%) |
| Arch opening | 10.1 m (c2 gives 10.3 m), springing 11.3 m, rise 4.3 m, apex 15.6 m, four-centred; hall 8 m deep | build log pass 2 (curve within 0.05-0.1 of the photo); pass 7 on c2 |
| Inscription panel | 17.26-18.7 m high; apex gap 1.45 m in c2 | build log pass 6-7: measured on c2 at 31 px/m |
| Frame bands, outside in | grey-blue small tile 0.8 m (12 cm proud), navy arabesque border ~0.8 m, grey-blue ~1 m, inner field 10.9 m | build log pass 6-7: measured on c2 |
| Cresting | white stepped merlons 0.16 + 0.06 m every 0.3 m on a white coping | build log pass 7: measured on c2 |
| Dado | 1.2 m marble | build log pass 7 |
| Back wall, lower | central door 3.7 m wide, flat four-centred head at 6.5 m; side doors ~1.6 × 2.4 m with pointed niches 2.6-4.3 m above; taller niches 4.9-6.9 m; dark-blue band 7.2-8.0 m; tympanum 5.2 m wide to ~12 m with a window niche 3 × 2.75 m, 1 m deep | build log pass 7: measured on c2 (~55 px/m across, ~69 px/m up) |
| Vault ribs | 8 ribs as 4 nested chevrons | build log sculta pass 2: counted on c2 |

## Arcades
| Fact | Value | Source |
|---|---|---|
| Bay pitch | 4.5 m | build log pass 1; rechecked pass 7 (c2: 140 px at 31 px/m) |
| Wide bays beside the iwan | 7.2 m, 12.3-19.5 m from the axis | build log pass 1; pass 7 (c2: 225 px) |
| Storey heights | lower storey to 4.75 m, band to 5.45 m, upper to 10.9 m, parapet top 12.1 m (c2 suggests ~12.4 m) | build log pass 1 (base hidden by the crowd, ±5%); pass 7 |
| Wide bay upper window | 2.3 m wide, mullion, two pointed lights and a roundel | build log pass 7: from c2 |
| Roof lamps | about every 9 m along both parapets, 2 more at the drum's foot | build log pass 6: from night photo c5 |
| Night bay colours | ~22% pink-red, ~18% white, rest warm | build log pass 6: estimated from c5 |

## Dome and lantern
| Fact | Value | Source |
|---|---|---|
| Size and place | ~17 m wide, apex ~34 m, ~33 m behind and ~22 m left of the iwan axis | build log pass 1: measured (code: radius 8.3, top 34.15 m; pass 6 log says point at 35.0 m, not resolved) |
| Drum diameter | 16.6 m | build log pass 6: measured on c2 |
| Bulb profile | r/R 1.0 at 0.15 h, 0.98 at 0.42 h, 0.92 at 0.6 h, 0.75 at 0.79 h, 0.49 at 0.93 h; bulb h/w 0.42 | build log pass 7: measured on c2 |
| Inscription girdle | ~0.2 D (3.2 m) high, on top of the drum; ground colour in c2 #888882 | build log pass 6-7: measured on c2 |
| Drum shown below the girdle | 0.32 D in c2 | build log pass 7 |
| Drum cartouches | four, 0.6 D wide × ~2.9 m, gabled crown, raised border | build log pass 6: measured on c2 |
| Lantern at the dome's foot | pale-grey cupola 9.2 m across; white octagonal lantern 4.9 m across × 2 m, 8 piers | build log pass 6: measured on c2 |

## Minaret (behind the gold iwan)
| Fact | Value | Source |
|---|---|---|
| Position and height | ~6.5-9 m behind the pishtaq face; top 44.9 m (code) | build log pass 1 (measured ~9 m, moved to 6.5 m to match the overlap in the photo) |
| Shaft diameter | D = 3.9 m | build log pass 7 |
| Courses in D | grey band 0.43 D, its top 0.12 D under the corbel; corbel 0.67 D tall flaring to 1.58 D; parapet 0.39 D; gallery 0.39 D; brim 1.8 D; upper shaft 1.3 D tapering 0.67 → 0.52 D; finial ~1 D of 5-6 balls | build log pass 7: measured on c2 |
| Gallery | 12 gilded posts with a blue glazed diagonal lattice; corbel of 2 tiers of 16 hanging pendants | build log pass 7: from c2, c7 and a night photo |
| Ring colour | neutral grey, RGB (135, 137, 137) in c2 | build log pass 7 |

## Saqqakhaneh
| Fact | Value | Source |
|---|---|---|
| Place and size | ~8.8 m across, ~19 m in front of the facade, ~11 m right of the axis (scaled 0.88 in the code: corner radius 3.9 m) | build log pass 1: measured |
| Elevation | arch 2.0 m of a 3.0 m face, springing 1.9 m, apex 3.2 m; tile panel 4.0 m; gilded relief zone ~0.9 m; zigzag frieze ~1 m; flared eaves ~0.6 m | build log pass 7: measured on c2 at ~60 px/m |
| Dome | h/w 0.46; eight convex gores with proud ribs over the corners; finial of six balls ~2.3 m (~0.8 of the dome's height) | build log pass 6-7: measured on c2 |
| Dates | built 1144-1145 AH; basin brought from Herat for Nader Shah; octagonal cover and dome by Esmail Khan | [Persian Wikipedia «صحن انقلاب»](https://fa.wikipedia.org/wiki/%D8%B5%D8%AD%D9%86_%D8%A7%D9%86%D9%82%D9%84%D8%A7%D8%A8) |

## Floor, people, birds
| Fact | Value | Source |
|---|---|---|
| Marble | hexagonal slabs ~1.6 × 0.96 m, dark joints, dark strips every 9.6 m | build log pass 3/6: estimated from c5 and aerial photo n20 |
| Carpets | runners at the front left only; c2 shows open marble | build log pass 6 |
| Visitors | ~65% women (1 in 5 in a white printed prayer chador), ~28% men, ~7% children; ~62% walking | build log pass 6: estimated from c2 |

## Colours sampled from photos
| Fact | Value | Source |
|---|---|---|
| Day sky zenith / horizon | #5d92d6, #6886bc / #addbfd, #a8b6dd | build log pass 3 |
| Night sky | #000000-#0a0905 | build log pass 3 |
| Floor at night, near the shrine / far | #de9e60 / #7b7e8d | build log pass 3: sampled from c5 |
| c2: tile wall / pishtaq / iwan gold in shade / vault / dome in sun / floor / sky | #3d4c5c / #485468 / #564029 / #462916 / #a69f90 / #a1b0b9 / #6498de | build log pass 4 |
| c2: arcade / sky / pishtaq frame / dome | #3a4958 / #6b9de2 / #475469 / #9a9487 | build log pass 6 |
| Distant tile mix | ~#4b5a78 | `reviews/2026-12-20-orchestrator-review-6-20-dec-orchestrator-heavy-owner.md` |

## Inscriptions shown (only verified text; everything else is plain tile or goldwork)
| Where | Exact text | Source |
|---|---|---|
| Pishtaq panel over the arch, cream thuluth on dark lapis, two tiers | basmala and Surah Maryam 19:1-4: «بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ ‧ كٓهيعٓصٓ ‧ ذِكْرُ رَحْمَتِ رَبِّكَ عَبْدَهُۥ زَكَرِيَّآ ‧ إِذْ نَادَىٰ رَبَّهُۥ نِدَآءً خَفِيًّا ‧ قَالَ رَبِّ إِنِّى وَهَنَ ٱلْعَظْمُ مِنِّى وَٱشْتَعَلَ ٱلرَّأْسُ شَيْبًا وَلَمْ أَكُنۢ بِدُعَآئِكَ رَبِّ شَقِيًّا» | the encyclopaedia entry on the shrine's buildings, south iwan (lib.eshia.ir 23022/1/199: a band of Surah Maryam in white thuluth); studies of the Atiq courtyard inscriptions (https://sid.ir/fileserver/jf/10006813941503.pdf, https://www.ensani.ir/fa/article/download/501481); Quranic text in the standard Uthmani reading |
| Narrow band above it, yellow Kufic | basmala and Surah Ya-Sin 36:1-5: «بسم الله الرحمن الرحيم يس والقرآن الحكيم إنك لمن المرسلين على صراط مستقيم تنزيل العزيز الرحيم» | same sources (verses of Ya-Sin in yellow Kufic above the Maryam band) |
| Dome girdle, courtyard side, opening words only (gold on lapis) | «بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ مِنْ عَظَآئِمِ تَوْفِيقَاتِ ٱللَّهِ سُبْحَانَهُ» | entekhab.ir item 50840 and a blog on the shrine (address not recorded); the rest of the band is a dedication naming a ruler and is not written |
| Green plaque on one face of the Saqqakhaneh | «خواهران» | read on photo c2 |

Left plain because no published text was found (build log pass 5): the rest of the dome girdle, the drum cartouches
(a 1084 AH repair record whose text is not published), the minaret ring, the Saqqakhaneh frieze (c2 shows chevron
goldwork, not writing), the iwan's inner bands and back-wall band, the tablet over the gold door.

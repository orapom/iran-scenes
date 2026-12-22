# «سی‌وسه‌پل» — Si-o-se-pol

- **Persian / English:** «سی‌وسه‌پل» / Si-o-se-pol (as in `src/places.js`); city «اصفهان» / Isfahan
- **Province / country:** «اصفهان» / Isfahan, Iran
- **Scene:** `src/scenes/si-o-se-pol.js`, parts in `src/scenes/si-o-se-pol/`
- **Live:** https://orapom.github.io/iran-scenes/si-o-se-pol/
- **State:** built (`built: true` in `src/places.js`; all scene files committed)

## What it is
Si-o-se-pol ("thirty-three bridges"), officially the Allahverdi Khan Bridge, is the Safavid two-storey arched bridge
over the Zayandeh River in Isfahan, built about 1599–1602 for Shah Abbas I under the supervision of his commander
Allahverdi Khan. About 298 m long, it carries the Chahar Bagh axis across the river and is the largest of Isfahan's
historic bridges; its lit arches reflected in the river are one of the best-known images of Iran.

سی‌وسه‌پل، با نام رسمی پل الله‌وردی‌خان، پل دوطبقهٔ طاق‌دار دورهٔ صفوی بر زاینده‌رود در اصفهان است که در حدود
سال‌های ۱۵۹۹ تا ۱۶۰۲ میلادی به دستور شاه‌عباس یکم و با سرپرستی سردارش الله‌وردی‌خان ساخته شد. این پل نزدیک به
۲۹۸ متر درازا دارد، محور چهارباغ را از روی رودخانه می‌گذراند و بزرگ‌ترین پل تاریخی اصفهان است؛ طاق‌های روشن آن
و بازتابشان در آب از شناخته‌شده‌ترین تصویرهای ایران است.

## The viewpoint and why
- **Desktop ("wide"):** standing on the water at the foot of the upstream (west) face, eye 1.7 m above the water,
  looking along the face (`pos (0, 1.7, 0)`, `look (-3, 3.2, -40)`, fov 44°). The bridge recedes to the left at a
  steep angle; the three wide north spans and their round stone tower are close on the right, and the 33 arches run
  off toward the south bank. This is the classic view most photos take: r07 (the main reference) and r03.
- **Phone ("tall", aspect < 0.8):** 15.5 m off the face near the north end, looking 50 m down the bridge
  (`bridgeToWorld(2.5, 1.9, 15.5)` → `bridgeToWorld(-50, 6.2, 0)`), fov widened 1.3× by the engine. The tower sits
  about 60 % across the frame and the masonry fills about 30 % of its height (compare the tall frame r09).
- The sun (by day) or moon (by night) is placed where the real light direction falls in each view and clamped into
  the frame.

## How it is built
| Part | File(s) | How |
|---|---|---|
| views, light, shadows | `src/scenes/si-o-se-pol.js` | two cameras; sun direction from the disc's screen position (`lightDir` −0.807, 0.407, −0.429); static 4096² PCF-soft shadow map fitted to the bridge; day/night fog, hemisphere and sun/moon colours; engine `key`/`back` lights off; debug hook `window.__sosp` with `?debug=1` |
| bridge geometry | `src/scenes/si-o-se-pol/bridge.js` | `layout()` spans and piers, `bayList()` upper bays; `bridgeGeometry()` extrudes walls with arch holes: two-order lower arches, stone pier feet and cutwaters, string course, open upper bays with pishtaq panels, vaulted cells, dividers with doors, back wall, coping, two round towers; upstream half mirrored for the downstream face |
| brick and stone | `src/scenes/si-o-se-pol/bridge.js` (`masonryMaterial()`), `src/scenes/si-o-se-pol/tex.js` | MeshStandardMaterial patched with `onBeforeCompile`: procedural running-bond brick and ashlar in bridge coordinates (no UVs, no tiling), voussoirs round every arch, courses along the soffits, weathering, lime band and wet line, vault AO and water bounce, night glow per vault and cell; `brickToneTexture` gives one texel per brick (512 × 256 bricks) so the pattern holds at distance; cheap path (`uCheap`) in the mirror pass |
| grilles | `src/scenes/si-o-se-pol/bridge.js` (`grilleWindows()`) | arched barred windows in the wide north piers, canvas lattice, glowing at night |
| water | `src/scenes/si-o-se-pol/water.js` | three.js `Reflector` at 0.3× screen, MSAA 2; slow swell and fine chop; clean blue-green body, Fresnel, sun glitter; 2.5 m band of clearer water at the pier feet |
| banks and city | `src/scenes/si-o-se-pol/city.js` | stone embankments to promenades 1.9 m above the water, low city blocks, riverside landing with kiosks, 16 taller blocks behind the south bank in the haze, street lamps, a mountain strip on a 2200 m arc for Kuh-e Soffeh and the hills |
| trees | `src/scenes/si-o-se-pol/trees.js` | copied from the Masuleh scene's tree builder: crossed leaf-card clumps that sway; plane trees of every age, 14 poplars, shrubs; two instanced draws |
| people | `src/scenes/si-o-se-pol/people.js` | simple figures (about 1.68 m) in the near open bays and on the pier stones; `src/lib/people.js` did not exist when the last round started |
| clouds | `src/scenes/si-o-se-pol/clouds.js` | a dome cap following the camera: broken soft cloud layer, thin round the sun, hazy at the horizon; moonlit wisps at night |

## Day and night
- **Day:** a late-afternoon sun from the west (left) rakes the brick under a broken cloud layer; the sun disc is drawn
  at 0.62× the engine's size with its glare dimmed. Water a clean blue-green (`#2f6a86`).
- **Night** (from night photos r10, r11, r12): each lower vault and upper cell glows amber on its soffit from its own
  lamp strength (0.7–1.15), the feet and panel faces stay dark, the light falls off toward the middle of the bridge;
  the lit arches double in dark blue water (`#03070d`), street lamps line both promenades, city windows are lit and
  the moon glitters on the water.

## Eras
`today` only. No explore mode.

## Known gaps
- From the camera's stand-off the sky does not show through the upper bays (true to r03 from the same spot; it shows
  only from close, as in r07).
- People are simple figures, not yet from `src/lib/people.js`.
- The light is a clear late-afternoon sun, not r07's overcast.
- Cutwater tops in shade read a little blocky.
- No weir cascade downstream and no small passages through the piers.
- The engine's sun glow sprite still reads a little larger than the real sun.
- The end pavilion is not modelled (out of frame).
- Spans, piers and heights are estimated from photos; no measured drawing or survey was used (see NOTES.md).
- Water colour follows the owner's order (clean blue), not a photo; several reviews asked for olive-brown water.
- All 27 reference photos come from the Commons category; no wider photo search is recorded.
- `tex.js` still exports the unused `brickTextures`.

## Frame time
Last measured in round 4 (20 Dec 2026), 2560×1600, means of 20 frames over 3 runs, on a busy machine (load average
about 5–7), not the reference laptop of `src/scenes/README.md`:

| View | Frame |
|---|---|
| Day | 6.4 / 5.8 / 7.1 ms |
| Night | 6.6 / 6.8 / 7.0 ms |
| Phone | 4.0 ms |

Start-up 0.4–0.5 s; scene build about 140 ms. Around or above the ~6 ms budget; not re-measured on the reference
laptop.

## History of the place
The bridge was built over the Zayandeh River in Isfahan, the Safavid capital, for Shah Abbas I; English Wikipedia
gives 1599–1602, while Persian Wikipedia dates the idea to 1008 AH and the order to finish it to 1011 AH
([en](https://en.wikipedia.org/wiki/Si-o-se-pol), [fa](https://fa.wikipedia.org/wiki/سی‌وسه‌پل)). The work was
supervised by Allahverdi Khan, Shah Abbas's commander-in-chief, of Georgian origin, after whom the bridge is officially
named; Persian Wikipedia names the designer as Ostad Hossein Bana Esfahani
([fa](https://fa.wikipedia.org/wiki/سی‌وسه‌پل)). It was built to serve both as a bridge and as a dam, with two
superimposed rows of arches; English Wikipedia gives a length of 297.76 m and the popular name means "bridge of
thirty-three [spans]" ([en](https://en.wikipedia.org/wiki/Si-o-se-pol)). It carried the Chahar Bagh avenue across the
river and linked the city to the Armenian quarter of New Julfa ([en](https://en.wikipedia.org/wiki/Si-o-se-pol)).
In the Safavid period it hosted the Ab-pashan water festival and the Armenians' Khaj-shooyan ceremony
([fa](https://fa.wikipedia.org/wiki/سی‌وسه‌پل)). Sources differ on its size: Persian Wikipedia gives 295 m long and
14 m (infobox 13.75 m) wide ([fa](https://fa.wikipedia.org/wiki/سی‌وسه‌پل)). It was entered on Iran's national
heritage list as no. 110 on 15 Dey 1310 SH ([fa](https://fa.wikipedia.org/wiki/سی‌وسه‌پل)). In droughts (2000–02
and 2013) the river was dammed upstream to supply water to Yazd province
([en](https://en.wikipedia.org/wiki/Si-o-se-pol)). Photos: [Commons category](https://commons.wikimedia.org/wiki/Category:Si-o-se_Pol).

## Files here
- `SOURCES.md`: every reference image. `refs/`: the local copies (git-ignored; `node tools/fetch-refs.mjs si-o-se-pol`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `reviews/`, `briefs/`: dated reviews, briefs and build logs.
- Longer write-up: `docs/scenes/si-o-se-pol.md`.

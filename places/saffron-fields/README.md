# «مزرعه زعفران» — Saffron Fields

- **Persian / English:** «مزرعه زعفران» / Saffron Fields (as in `src/places.js`); city «تربت حیدریه» / Torbat-e Heydarieh
- **Province / country:** Razavi Khorasan («خراسان رضوی»), Iran; county Torbat-e Heydarieh
- **Scene:** `src/scenes/saffron-fields.js`, parts in `src/scenes/saffron-fields/`
- **Address:** https://orapom.github.io/iran-scenes/saffron-fields/ (live state: see CHANGELOG)
- **State:** second pass, 22 Dec 2026.

## What it is
Saffron is the dried red stigma of the saffron crocus (*Crocus sativus*), which flowers in autumn; Iran is its main grower and Torbat-e Heydarieh, in Khorasan, is one of its best-known centres. This place is not one named field but a typical saffron field near the city at harvest, soon after dawn in mid-autumn, when the purple flowers are picked by hand. The land is a real farmed strip just south-west of the city, 35.190 N, 59.1617 E, 1217 m; that saffron grows on that very strip is assumed.

زعفران کلاله سرخ و خشک‌شده گل زعفران (*Crocus sativus*) است که در پاییز گل می‌دهد. ایران بزرگ‌ترین تولیدکننده آن است و تربت حیدریه در خراسان از شناخته‌شده‌ترین کانون‌های آن. این صحنه یک مزرعه نام‌دار نیست، بلکه مزرعه زعفرانی نمونه در نزدیکی شهر هنگام برداشت است، اندکی پس از سپیده‌دم در میانه پاییز، که گل‌های بنفش با دست چیده می‌شوند.

## The viewpoint and why
Eye about 0.46 m over the soil, among the flowers, looking along the rows at azimuth 72 degrees, the true direction of the
plots there. Behind them stand the real bare hills, 5-7 km off and only about 2 degrees high. Close, low views along the
rows are how most photographs of the harvest show it.

## How it is built
| Part | File | How |
|---|---|---|
| Flower | `flower.js`, `shade.js` | six broad obovate tepals, rounded across like the cup, thin against the light, with forking veins, stigmas, anthers, pale tube, leaves; six stages from bud to wide open; four levels of detail |
| Planting | `rows.js`, `plan.js` | rows 25 cm apart: dense broken runs of 5-14 flowers a foot where still in flower, leaf tufts and a few missed flowers where picked; loose crumbs and clods; the plan says which plots are picked and how far the pickers have come (imagined, as in photos 09 and 01) |
| Leaves | `leaves.js` | tufts of 8-15 cm arching blades with a white midline, three levels of detail |
| Earth banks | `banks.js` | lumpy strips between the plots, of the soil's own material |
| Straw, fallen tepals | `litter.js` | instanced, within 7 m of the eye |
| Soil | `soil.js` | tan to red-brown earth from stamped clods and grit at two scales, crumbs and grains near the eye, fine cracks where a crust has dried; loose angular clods to about 7 cm, more than half buried, thickest between the rows; a fine grid that goes with the visitor |
| Land and hills | `hills.js`, `dem.js` | SRTM 1 arc-second every 125 m, nothing raised by hand |
| Neighbouring land | `around.js` | the site map's plots, tracks, railway and pond as plain colour on the land; low banks round the nearest (`banks.js`) |
| Pickers and buckets | `pickers.js`, `bucket.js`, `heap.js` | the shared people library; plastic buckets as in the photos |
| Sack and jacket | `sack.js`, `jacket.js` | a plain white woven sack half full of flowers and a faded blue quilted jacket on the picked ground |
| Contact shade | `contact.js` | soft shade at the foot of clumps, people and things, drawn out away from the light, in one small picture the soil reads |
| Site map | `sitemap.js` | plots, tracks, railway and pond traced by eye from satellite imagery |

## Day and night
By day the light follows the shared sky's sun; the low sun shines through the petals. By night moonlight and the shared stars; the pickers
are there only by day.

## Eras
`today` only (one state; no `eras` export).

## Known gaps
The track beside the field is placed by eye. The neighbouring plots, the other tracks, orchard, railway and pond are only colour on the land, not yet right on foot, so the map
keeps them as not built. The pickers sit or bend, not a true squat. No woven baskets, no dew, no village lights yet.

## Frame time
7.4-7.5 ms GPU (least of 40 frames, two runs) at 2560x1600, day, 2.0 M triangles, on a very busy machine; the version before, in turn with it, 7.4. The aim is 6.

## History of the place
Saffron's origin is debated; Iran, Mesopotamia, India and Greece have all been suggested ([Wikipedia: Saffron](https://en.wikipedia.org/wiki/Saffron)). The English word comes through Old French and Medieval Latin from the Persian *zafarān* (same source). The crocus is sterile and grown from corms planted mostly in June, 7–15 cm deep; its flowers open only in October, after most other plants have set seed (same source). About 150,000 flowers, or 440,000 hand-picked stigmas, make one kilogram, which is why saffron is so costly (same source). Iranian saffron is graded as sargol (red tips only), pushal, bunch and konge (same source). In Persian it is called «زعفران» and counted the most precious Iranian spice ([Persian Wikipedia: زعفران](https://fa.wikipedia.org/wiki/%D8%B2%D8%B9%D9%81%D8%B1%D8%A7%D9%86)). Torbat-e Heydarieh, the city near the field, takes its name from the tomb of the Sufi Qutb al-Din Haydar ([Wikipedia: Torbat-e Heydarieh](https://en.wikipedia.org/wiki/Torbat-e_Heydarieh)).

## Files here
- `SOURCES.md`: every reference image, and the sources used for the history. `refs/`: the local copies
  (git-ignored; `node tools/fetch-refs.mjs saffron-fields`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `briefs/`: the task briefs and `PROGRESS.md`, where to go on. `reviews/`: the outside review of 22 Dec 2026.

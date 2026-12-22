# «مزرعه زعفران» — Saffron Fields

- **Persian / English:** «مزرعه زعفران» / Saffron Fields (as in `src/places.js`); city «تربت حیدریه» / Torbat-e Heydarieh
- **Province / country:** Razavi Khorasan («خراسان رضوی»), Iran; county Torbat-e Heydarieh
- **Scene:** `src/scenes/saffron-fields.js`, parts in `src/scenes/saffron-fields/`
- **Address:** https://orapom.github.io/iran-scenes/saffron-fields/ (live state: see CHANGELOG)
- **State:** fifth pass, complete, 22 Dec 2026.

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
| Flower | `flower.js`, `shade.js` | six broad obovate tepals, each with its own wavy rim, thin against the light, with forking veins, a dark throat and a pale edge, stigmas, anthers, tube, leaves; seven stages from bud to wide open and a spent one; four levels of detail, the farthest with a plainer material |
| Planting | `rows.js`, `plan.js` | rows 25 cm apart: broken runs of clumps, 5-15 flowers from one foot at uneven distances, each clump of its own age, shape and lean, almost closing the row, thinning out at the ends, where still in flower, about half of them with leaves; leaf tufts and a few missed flowers where picked; the plan says which plots are picked and how far the pickers have come (imagined, as in photos 09 and 01) |
| Leaves | `leaves.js` | tufts of 8-15 cm blades with a white midline, arching where picked, upright among flowers; three levels of detail |
| Earth banks | `banks.js`, `plan.js` | strips of uneven width and height between the plots, with heaps here and there, of the soil's own material |
| Dry scrub, stubble | `scrub.js` | dry grass and thorny scrub on banks and verges to 46 m; stubble and short green in rows on the neighbouring plots to 15 m |
| Track | `plan.js`, `soil.js`, `hills.js` | the dirt track beside the field: two ruts, a crown, verges |
| Straw, fallen tepals | `litter.js` | instanced, within 7 m of the eye |
| Soil | `soil.js` | tan to red-brown earth from stamped clods and grit at two scales, crumbs and grains near the eye, fine cracks where a crust has dried; a fine grid that goes with the visitor, raised by the same picture |
| Broken tilth | `tilth.js` | angular clods 2-10 cm, half sunk, and crumbs, in patches one furrow wide laid along the rows, three levels of detail, to 9.6 m |
| Land and hills | `hills.js`, `dem.js` | SRTM 1 arc-second every 125 m, nothing raised by hand |
| Neighbouring land | `around.js` | the site map's plots, tracks, railway and pond as plain colour on the land; low banks round the nearest (`banks.js`) |
| Pickers and buckets | `pickers.js`, `bucket.js`, `heap.js` | six people from the shared people library, each with a hand in a clump at the edge of what is picked, and eleven far off; plastic buckets as in the photos |
| Picking poses | `pick-poses.js` | squatting, squatting with a hand on the bucket, kneeling, bent over soft knees; added to the people library's table under names of the scene's own |
| Work clothes | `clothes.js` | near figures only: looser cloth, folds, checks, stripes, flowers, quilting and earth, in coordinates that run round and along each limb |
| Headscarf, back of the tunic | `headscarf.js`, `tunic-tail.js` | printed cotton and a tunic's back, cut on the bent body's own frame |
| Sack and jacket | `sack.js`, `jacket.js` | a plain white woven sack, slumped, its mouth sagging open with a rolled lip, its empty end behind, half full of flowers, and a faded blue quilted jacket on the picked ground |
| Contact shade | `contact.js` | soft shade at the foot of clumps, people and things, drawn out away from the light, in one small picture the soil reads |
| Site map | `sitemap.js` | plots, tracks, railway and pond traced by eye from satellite imagery |

## Day and night
By day the light follows the shared sky's sun; the low sun shines through the petals. By night neutral moonlight, nearly without colour, pale rims on the petals, and the shared stars; the pickers
are there only by day.

## Eras
`today` only (one state; no `eras` export).

## Known gaps
The track beside the field is placed by eye. The field and the stubble field beside the track can be walked; the orchard has no trees yet, the green plot is thin on foot, and the other tracks,
railway and pond are only colour on the land, so the map keeps them as not built. The picking hand is open, not pinching a flower; pickers farther than 15 m wear plain clothes. No woven baskets, no dew, no village lights yet.

## Frame time
6.0 ms GPU (least of 400 frames, three runs, in short bursts in turn with the version before: 7.2) at 2560x1600, day, 1.8 M triangles, on a busy machine.

## History of the place
Saffron's origin is debated; Iran, Mesopotamia, India and Greece have all been suggested ([Wikipedia: Saffron](https://en.wikipedia.org/wiki/Saffron)). The English word comes through Old French and Medieval Latin from the Persian *zafarān* (same source). The crocus is sterile and grown from corms planted mostly in June, 7–15 cm deep; its flowers open only in October, after most other plants have set seed (same source). About 150,000 flowers, or 440,000 hand-picked stigmas, make one kilogram, which is why saffron is so costly (same source). Iranian saffron is graded as sargol (red tips only), pushal, bunch and konge (same source). In Persian it is called «زعفران» and counted the most precious Iranian spice ([Persian Wikipedia: زعفران](https://fa.wikipedia.org/wiki/%D8%B2%D8%B9%D9%81%D8%B1%D8%A7%D9%86)). Torbat-e Heydarieh, the city near the field, takes its name from the tomb of the Sufi Qutb al-Din Haydar ([Wikipedia: Torbat-e Heydarieh](https://en.wikipedia.org/wiki/Torbat-e_Heydarieh)).

## Files here
- `SOURCES.md`: every reference image, and the sources used for the history. `refs/`: the local copies
  (git-ignored; `node tools/fetch-refs.mjs saffron-fields`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `briefs/`: the task briefs and `PROGRESS.md`, where to go on. `reviews/`: the outside review of 22 Dec 2026.

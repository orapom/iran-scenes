# Iran in 3D · ایران سه‌بعدی

Real-looking, real-time 3D scenes of Iran: at least one place for each of the 31 provinces, its seas and islands, and places in the lands around it, each from one fixed view, by day and by night, with a flock of birds and the moon. The main page is one map of Iran and the lands around it, with the places being worked on now; the map with every place, in 2D and 3D, is at `/dev/`.

**Site:** https://orapom.github.io/iran-scenes/ · all places: https://orapom.github.io/iran-scenes/dev/

| Built | Province | Place |
|---|---|---|
| ✓ | Mazandaran | Mount Damavand over the Lar meadow |
| ✓ | Fars | Persepolis |
| ✓ | Fars | Arg of Karim Khan, Shiraz |
| ✓ | Fars | Persepolis, the whole site, to walk through (west front, Great Stairway, Gate of All Nations so far) |
| ✓ | Gilan | Masuleh in the mist |
| ✓ | Isfahan | Si-o-se-pol over the Zayandeh River |
| ✓ | Kerman | The Kaluts of the Lut desert |
| ✓ | East Azerbaijan | Kandovan, the cliff village |
| ✓ | Zanjan | Dome of Soltaniyeh |
| ✓ | Khuzestan | Chogha Zanbil ziggurat |
| ✓ | Hormozgan | Hormuz Island, the red beach |
| ✓ | Tehran | Golestan Palace |
| ✓ | Lorestan | Falak-ol-Aflak Castle |
| ✓ | Ardabil | Mount Sabalan |
| ✓ | Razavi Khorasan | Tomb of Ferdowsi |
| ✓ | Razavi Khorasan | Imam Reza Shrine: the whole complex, inside and out |
| ✓ | Kermanshah | Taq-e Bostan |
| ✓ | Qazvin | Alamut Castle |
| ✓ | West Azerbaijan | Takht-e Soleyman |
| ✓ | Yazd | Dowlatabad Garden |
| ✓ | South Khorasan | Akbarieh Garden |
| ✓ | Fars | The narcissus plain near Kazerun |
| ✓ | Fars | Dasht-e Barm, the oak plain |
| ✓ | Bushehr | The sunken liner Raffaello, in the Persian Gulf off Bushehr |
| ✓ | Sea of Oman | A sinking aircraft carrier (imaginary: it never happened) |
| ✓ | Mecca (Saudi Arabia) | Masjid al-Haram and the Kaaba, inside and out |
| ✓ | Fars | Old Bazaar of Kazerun, today and as inferred for the 1920s |
| ✓ | Fars | Nazar Garden, Kazerun, today and about 1891 |
| ✓ | Sistan and Baluchestan | Shahr-e Sukhteh, the Burnt City: the excavated mound today and the city about 2500 BC |
| … | 11 more | see `src/places.js` |

Everything is three.js and code: no photos, no models, every texture is drawn in a canvas at start-up.

## Use a scene in your app

As a background in an iframe (no buttons, no text):

```html
<iframe src="https://orapom.github.io/iran-scenes/damavand/?embed=1&theme=night" style="border:0;width:100%;height:100vh"></iframe>
```

Or as a module in your own page:

```js
import { show, PLACES } from 'https://orapom.github.io/iran-scenes/assets/iran-scenes.js';
const view = await show(document.querySelector('#background'), 'persepolis', { theme: 'day' });
view.setTheme('night');   // eases over a second
view.destroy();
```

Places with two states (`today` and a reconstruction, `complete`) take `{ era: 'complete' }` (or `?era=complete` on
the page); `view.eras` lists them. `show` returns `null` when the browser has no WebGL. Reduced-motion users get one still frame.

## Work on it

```bash
npm install
npm run dev          # builds dist/ and serves it on http://localhost:8102
node tools/build.mjs damavand   # build only one scene page, faster
```

Add `?debug=1` to a scene page to get `window.__view.frame()` (one frame, ms) in the console.

- `src/engine.js`: renderer, sky, stars, clouds, lights, birds, moon, day/night.
- `src/scenes/<id>.js` (+ `src/scenes/<id>/`): one place. Contract in `src/scenes/README.md`.
- `src/places.js`: every place: names in Persian and English, province and county, map pin, age, reference photos.
- `src/map/`: the projection, province and sea shapes, the islands of the Persian Gulf (`tools/make-map.mjs`), and
  the countries around Iran, loaded when one zooms out (`tools/make-region.mjs`);
  `tools/check-pins.mjs` checks every pin against its province or country.
- `places/<id>/`: everything about a place that is not code: what it is, the viewpoint, how it is built, reference
  photo sources, measured facts, changelog, reviews and briefs. The standard: [places/README.md](places/README.md);
  `tools/check-places.mjs` checks it, `tools/fetch-refs.mjs <id>` downloads a place's reference photos (never committed).
- `site/fresh.js` (22 Dec 2026): a page opened before an update asks for script files the update removed. The build puts
  this file in every page and ties it to every lazy `import()` of our own files: the page then reloads once, or offers a
  button while exploring. `tools/check-fresh.mjs` tests it. Nothing to do in a scene: write a plain `import('./x.js')`.
- `tools/work/`: the scripts and the common brief used to build and review scenes with agent workers.

## Contributing

To add a place or refine one, see [CONTRIBUTING.md](CONTRIBUTING.md): fork, branch, the `places/<id>/` folder
standard, build and check day and night on desktop and phone, the review, the changelog entry and the pull request.
- `src/view.js`: the public entry; `LOADERS` lists the built scenes.
- `src/pages/`, `site/`: the main page (`site/index.html`, `site/home.css`, `src/pages/home.js`), the map with every place at
  `/dev/` (`site/dev.html`, `src/pages/map.js`) and the scene pages. A place stands on the main page when it has `home: true`
  in `src/places.js`.

## License

Public domain ([CC0 1.0](LICENSE)): use, change and share without asking. Province borders, coasts and seas come from
[Natural Earth](https://www.naturalearthdata.com/) (public domain).
The main page's map: provinces of Iran and its neighbours from Natural Earth's admin 1 (`tools/make-home-map.mjs`), relief painted from
ETOPO 2022 and our own ground cover (`tools/make-home-relief.mjs`), pictures of the places from our own scenes
(`tools/make-home-pictures.mjs`). Its letters are Markazi Text, under the SIL Open Font License
([site/fonts/markazi-OFL.txt](site/fonts/markazi-OFL.txt)), not CC0.
The 3D map's heights and sea depths come from NOAA's
[ETOPO 2022](https://www.ncei.noaa.gov/products/etopo-global-relief-model) (15 arc-second over Iran, 60 arc-second for
the region; NOAA NCEI, doi:10.25921/fd45-gt74, CC0 1.0), and its coasts, lakes, rivers and borders from Natural Earth;
`tools/make-terrain.mjs` downloads and converts them into `site/terrain/` (its checks against published heights and
distances are in `site/terrain/checks.txt`).
Its natural colours are drawn in code from data, not from any picture: MODIS land cover, vegetation (NDVI), snow cover
and sea chlorophyll (NASA, through its GIBS service; NASA data have no restrictions on use), read back from NASA's
published colour tables into classes and numbers, and the USGS World Energy Project geologic maps of Iran (geo2cg,
doi:10.5066/P93ZEPFY) and of the Arabian Peninsula (geo2bg, doi:10.5066/P9GI9NS4), public domain;
`tools/make-cover.mjs` makes `site/terrain/cover-*.bin` from them, and `tools/make-rivers.mjs` traces the rivers from the
heights (flow accumulation), keeping Natural Earth's where the plains are too flat to trace. Lakes are drawn at the extent
MODIS saw in 2024; many of the region's lakes (Urmia, Hamun, Bakhtegan, the Aral) change a great deal from year to year.

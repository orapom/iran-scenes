# The site on Cloudflare too, and figures from ordinary visits

GitHub Pages stays the site's address. The same build goes to Cloudflare on every push to `main` (`.github/workflows/pages.yml`, job `cloudflare`), once the owner has put two secrets there ([OWNER.md](OWNER.md)).
Without them the job does nothing and says nothing; its failure never stops GitHub Pages. It takes what the job `build` made for GitHub Pages, no second build.

| File | What |
|---|---|
| `wrangler.jsonc` | what is sent up: the files and one small receiver |
| `ready.mjs` | makes the build ready, in place: cuts the cooked sheets, adds `_headers` and `404.html`, counts files and sizes |
| `_headers` | the headers sent with files |
| `worker.js` | the receiver, `/visit` |
| `../src/visits.js`, `../src/visits/` | the sender in the scenes' pages; `form.js`: all that a message may hold; `address.js`: where it goes |
| `../src/pages/visits-line.js` | the line that says so, with the switch |
| `../tools/visits.mjs`, `../.github/workflows/visits.yml` | reading |
| `../tools/check-visit-figures.mjs` | the test of all of it |

## Limits we rely on (Cloudflare's own pages, read on 31 Dec 2026; in brackets the page's own date)
| What | Free plan | Page |
|---|---|---|
| files in one version, size of one | 20,000; 25 MiB | developers.cloudflare.com/workers/platform/limits/ (22 Dec 2026) |
| requests for files | free, no limit, as long as the Worker is not started | /workers/static-assets/billing-and-limitations/ (12 Nov 2026) |
| byte ranges of files | **not answered**: `200` and the whole file. The same on Pages | the same page; /pages/configuration/serving-pages/ (30 Nov 2026) |
| `_headers` | 100 rules, 2,000 letters a line, not for answers of the Worker; two rules that set one header for a file are joined | /workers/static-assets/headers/ (22 Dec 2026) |
| requests to the Worker | 100,000 a day, 10 ms of processor each | /workers/platform/limits/ (22 Dec 2026) |
| Analytics Engine | 100,000 points written and 10,000 queries a day, kept three months, 20 words + 20 numbers + 1 index a point; "currently not billed" | /analytics/analytics-engine/pricing/ and /limits/ (23 Apr 2026) |
| Durable Objects (the day's counter) | 100,000 requests and 100,000 rows written a day | /durable-objects/platform/pricing/ (30 Dec 2026) |
| D1 (not used) | 100,000 rows written a day, 5 GB | /d1/platform/pricing/ (30 Oct 2026) |

Ours on 31 Dec 2026: 8,201 files, 306 MB, the largest 3.7 MB. Scripts kept from the last hours' builds come on top (the first upload had 19,321 files with them); over 20,000 `ready.mjs` leaves out the oldest builds' first. Each cooked scene like the shrine adds some 1,700 files:
at about five more of that size the levels must be put together (several to a file), or the plan changed. `ready.mjs` warns at four fifths.

## Why Workers with static assets, and not Pages
Both serve files free, both lack byte ranges, both take 20,000 files of 25 MiB. The receiver needs a counter for the day's cap: a Durable Object can be declared in the same Worker, while Pages needs a second Worker for it
(/workers/static-assets/migration-guides/migrate-from-pages/, 30 Nov 2026, note 4). So one thing is sent up, not two. Pages' 500 builds a month would not have mattered: we build at GitHub.

## The large files, without byte ranges
A phone fetches each level of a cooked sheet as a byte range (`src/cooked/levels.js`). Cloudflare would answer each with the whole file. So `ready.mjs` cuts them there: each level is a file of its own, `rest-<hash>/<place>.bin`, exactly the bytes of the range.
`low.bin` carries the header `X-Pieces`, and the phone asks for pieces; without the header (GitHub Pages) it asks for ranges as ever. Should a server answer a range with `200` or `404`, the phone turns to pieces by itself. Nothing on the branch `cooked` had to be cooked anew; new cookings are cut at 20 MB (`tools/cook.mjs`).
What ranges would take instead: `run_worker_first` for `/cooked/*` and code that reads the file and answers `206`. Then every level counts as a request to the Worker (a visit to the shrine takes 50 to 200): the 100,000 a day would be gone after some 500 to 2,000 visits, and then phones would get `429`. Not worth it.

## Headers
`Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: require-corp` allow shared memory (`crossOriginIsolated`). Nothing of ours comes from elsewhere, and workers, those made from blobs too, run under them. `Cross-Origin-Resource-Policy: cross-origin` and `Access-Control-Allow-Origin: *` keep it possible to show a scene in another page or app, as from GitHub Pages.
Files with a hash in their name are kept for a year; pages and all others are asked for anew each time. The same locally: `node tools/serve.mjs <port> <dist> --isolated`.

## Figures from visits
**Sent:** one message (300 to 400 bytes, 4 KB at most) when a scene is left, by `sendBeacon`: `src/visits/form.js` lists every field with its limits. Version, scene, state; the opening by stages; the first minute (pictures a second, the slowest twentieth, longest stop, where in the scene); jumps; changes of state; KB;
lost graphics contexts; errors (count, and file, line and column of the first, never its words); graphics card, cores, memory class, screen to ten points, kind of line, phone or computer. KB are those the page itself fetched; what workers fetch is not seen.
Left out of a phone's sight, a page often ends without a word: so it is sent when the page is hidden once the scene is there. What one does after coming back is not in it.
**Not sent, not taken, not kept:** names, e-mail, IP address, country, browser name, cookies, typed text, the page's address, any mark that would tell that two visits are one person's. The receiver of course gets the request from an address, as every server does; the code never reads it, and logs are off (`observability`, `wrangler.jsonc`: a log line would hold it). Analytics Engine adds the time.
**Nothing is sent** on GitHub Pages while `AWAY` in `src/visits/address.js` is empty; anywhere with Do Not Track or Global Privacy Control, with the switch off, where the browser keeps no storage (the choice could not be kept), in an embedded scene, in a measured run (`?numbers=1`), with `?debug=1`, by a test browser.
**The receiver** takes POSTs from `https://orapom.github.io` and its own address, at most 4 KB, only the exact form, only scenes we have, 5,000 visits a day for the whole world (`CAP`); beyond that it answers as always and writes nothing. An origin can be forged by a program: such a one could spoil a day's figures, not the site, which does not need the Worker.

**Reading:** `gh workflow run visits.yml -R orapom/iran-scenes -f days=14`; the table is on the run's page. With the key in one's own environment: `node tools/visits.mjs --days 14 --cards`. For each version, scene and kind of device: visits, middle and worst tenth, beside the version before.
Versions are compared as they followed each other: other days bring other visitors, so look at the number of visits and at the same kind of device before believing a difference.

## The address
At Cloudflare the pages send to their own address and `/visit`, by themselves. GitHub Pages' visitors are measured only once the full address stands in `src/visits/address.js` (`AWAY`). It is empty on purpose: the address holds the account's name, and this repository is public. The owner decides: another name for the account's
subdomain (OWNER.md, step 2), or this one is fine. Then write `https://iran-scenes.<...>.workers.dev/visit` there and publish: the line with the switch shows on GitHub Pages too.

## Trying it here
```sh
VISITS=http://localhost:8787/visit OUT=dist-gh node tools/build.mjs; mkdir dist-gh/cooked; git archive origin/cooked | tar -x -C dist-gh/cooked
cp -R dist-gh dist-cf; node cloudflare/ready.mjs dist-cf; mkdir dist-root; ln -s ../dist-gh dist-root/iran-scenes; node tools/serve.mjs 8233 dist-root &
sed 's#"../dist"#"../dist-cf"#' cloudflare/wrangler.jsonc > cloudflare/wrangler.test.jsonc
cd cloudflare; WRANGLER_SEND_METRICS=false npx wrangler@4.173.1 dev -c wrangler.test.jsonc --port 8787 --var TELL:1 --var ALSO:http://localhost:8233   # no account needed
node tools/check-visit-figures.mjs http://localhost:8233/iran-scenes,http://localhost:8787
```

## Later, not built: a new version for a share of the visits first
Workers can run two versions at once: `wrangler versions upload`, then `wrangler versions deploy <old>@90 <new>@10`, and with good figures `<new>@100` (/workers/versions-and-deployments/gradual-deployments/). What to mind:
- Each request is dealt out by itself, so a page of one version could ask the other for its scripts. A page and its files must stay together: Cloudflare's header `Cloudflare-Workers-Version-Key` keeps one visitor on one version, but a page without a cookie cannot send it with its first request.
  Simpler for us: the new build in a folder of its own on the same site (`/next/`), and the scene page sends one opening in ten there by chance, not remembered. The chunks of both are there anyway (`tools/keep-chunks.mjs`).
- The figures already carry the version, so `tools/visits.mjs` compares the two on the same days, which is the fair comparison. About 200 visits of one scene and kind of device in each show a difference of a tenth in the middle; fewer show only something broken.
- GitHub Pages cannot do this and goes on getting whole versions.

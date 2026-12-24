# What works: the book of methods

What sessions found out about making each kind of thing, by craft. It is advice, not a rule: take what fits, try something better, and leave the better way here for the next one.

| Craft | In one line: the best way we know now (25 Dec 2026) |
|---|---|
| [Working out a place](methods/place.md) | number the real place on the satellite picture, get the measured drawings first, solve the photos' cameras; how to mark a guess |
| [Two states: today and complete](methods/eras.md) | date every ruin and every part first; one geometry, one ground; old photographs solved |
| [Texts and inscriptions](methods/texts.md) | letters drawn stroke by stroke after the flat photo, no font, read back blind, put up with `inscription()` |
| [Mirror work](methods/mirror.md) | the drawing from two photos, the glass showing its own room |
| [Tile, brick, muqarnas, gold](methods/tile-brick.md) | scale on the largest photo first; `relief/tile.js` after a sharp photo, `haft-rang.js` by rule; muqarnas as one closed surface |
| [Reliefs and statues](methods/relief-statues.md) | by depth: named lines over the flat photo, or a real mesh from solved cameras |
| [Land: cliffs, mountains, woods, gullies](methods/land.md) | elevation data and the satellite picture read by script, steep faces with a mesh of their own |
| [Rock from near, old walls](methods/rock-walls.md) | rock traced from one photo (`rockPiece`), walls stone by stone (`wall`), colours by numbers |
| [Ground, paving, fields, water](methods/ground.md) | from a plan, not a repeated picture (`ground.js`) |
| [Carpets](methods/carpets.md) | on the knot grid, as the designer draws it |
| [Trees, shrubs, meadows](methods/plants.md) | the plant library: `makeTrees`, and `makeShrubs` for shrubs, tussocks, reeds, pots and palms, leaf by leaf without cards |
| [People, animals, cars, flags](methods/people.md) | the libraries, few near ones, hands on the tool, paths walked by program |
| [Light and night](methods/light.md) | numbers before tuning, the real sun, each lamp from a night photo |
| [Sources](methods/sources.md) | first what you already hold, the full size, the digger's own book, the web archive |
| [Judging, and what to do next](methods/judging.md) | the most wrong part first and once; old and new shuffled in one sitting |
| [Speed, cost, working beside others](methods/speed.md) | hide one thing at a time, least of 40 frames; traps in shaders; ports and workers |

## How this book stays alive
- **Before you make a part, look up its craft** (a minute): the best way, what already failed, what is open.
- **After a try that worked better, or failed in a telling way, change that craft's page in the same commit as your scene.** The better way goes to the top with where, scores before and after, minutes and date; the way it beat goes down to one line under "What did not work" with what beat it. A thing under "Open" that you
  solved leaves that list.
- You change the page yourself (GUIDE, chapter 13: name it when you publish: `publish-part.sh <id> "..." docs/methods/<craft>.md`); pull origin/main's copy first. Two lines to the coordinator are still welcome, for what others should hear at once.
- **Change the entry, do not add another one at the end.** A page stays short enough to be read before work; past about 120 lines, cut what nobody needs.
- Write only what you saw. One case is one case: say so. A score from one judge moves by half a point by itself ([judging](methods/judging.md)); "looks better to its builder" is worth writing, named as that.
- A fault in shared code goes to the coordinator (CLAUDE.md), not here.

Scores are realism/accuracy, 0 to 10, unless a line says otherwise; "blind" means the judge was not told which version is which. Scores before 23 Dec 2026 came from different reviewers: a hint only.
First gathered on 25 Dec 2026 from the logs, change logs, reviews and score tables of all scenes and shared jobs, and checked against the code of that day.

## Five things that hold for every craft
1. **Evidence, shape, surface, light, in that order.** Most long standstills were polish on a wrong shape or a wrong plan.
2. **The first round of a new way brings most; more rounds of the same way bring little.** When a part stands still, find the cause (evidence, way, or something shared such as light) and change that.
3. **Measure instead of tuning by eye:** counts, ratios of colours, one scale for photo and frame.
4. **Take away what looks drawn or repeated** before adding anything.
5. **A library that no scene uses helps nobody:** at the start of a pass take one weak part over to the library made for it. On 25 Dec 2026 no scene imported ground, plants, lamps or contact yet.

16:07 round 5 PEOPLE started
16:21 people.js, birds.js, barriers.js in; scene file: city floors/solids/bounds, sitemap, phone lens, explore bounds round both shrines. Walk test (build/q4.js) passes with no console errors: axis, fence, both shrines, into a Husayn gate hall, flight over the Husayn shrine, back to the opening view.
WORKS (checked headless, day 08:30 and night, 1280x800 and 375x812, no console errors)
- people.js: 255 pilgrims by day, 389 at night (fewer on phones), library people with the winter clothes of p02; walking both ways, standing, sitting in the gaps between stalls, more before both fronts. After 2 min of walking none is inside a solid or off the floor.
  Ten simulated minutes (before the two groups at the fronts were added): the walkers stay at least 6.6 m from the opening eye and within 10.3 m of the axis.
- birds.js: 75 birds of the shrine preset: on the paving (u -48), on the Husayn front, over both domes.
- barriers.js: fence and beds as boxes; everything outside plaza, ring roads and gate halls closed to walking, open to flying.
- Scene file: all handovers taken (posts, solids, halls, city floors and bounds, west edge at -292, sitemap). update() and applyColors() of any part's userData are called.
- Walk test with real key events (build/probe5.mjs + q4.js): axis, stalls/fence stop, Husayn wall stops, into a Husayn gate hall, up to the Abbas gate, west road, flight over the Husayn shrine, back to the opening view. Phone: enter, go to a spot, exit.
- Review finding 1: phone lens 44 degrees upright, eye 2 m from the ornament's axis (FRONT set VIEW). Finding 8: done.
ASSUMED: numbers of people and mix of clothes by eye from p02 and p12; pigeons' places are not from a photo.
NOT DONE / KNOWN
- GPU 5.7 ms at best, 6.3 to 9 median by day and night with the machine at load 85 to 100: at the edge of the 6 ms budget, measure again on a quiet machine.
- People throw no long sun shadows (contact shadows only; the sun's shadow map is drawn once). Black abayas are flat at night. The library's open jackets have a stepped shirt edge up close.
- After a flight one can land and walk on a shrine's roof; in the middle of a roof the walk could be stuck until F (fly) again. Not tested.
- No wheelchairs or carpets (not in the library). The site map's clicks were tried by CITY, not by me. Turning a phone over changes the lens, not the look point; not tested.
DONE

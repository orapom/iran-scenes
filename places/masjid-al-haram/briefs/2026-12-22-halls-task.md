# Section: halls (port 8301). Read 2026-12-22-sections-common.md first.
Build the prayer halls of the Saudi expansions round the mataf ring, at their true plan, inside and out:
- The first Saudi expansion (1955-76) ring of halls behind the mataf expansion, the King Fahd expansion (1988-2005,
  west side) and the third (King Abdullah) expansion to the north, with their courtyards, as far as the outer walls
  (the gates and plazas are the `gates` worker's).
- You also own ring.js (the mataf expansion ring): replace its placeholder "halls beyond as flat roofs" with your halls
  and make the ring and halls meet as in reality. Keep the set view's look of the ring (it is live and approved).
- Interiors: the ground floor halls (marble columns, arches, ceilings, hanging lanterns and chandeliers, carpets in
  rows facing the Kaaba, Zamzam water coolers, shelves of books where photos show them, people praying and sitting from
  src/lib/people.js facing the Kaaba), then the first floor and the roof (the roof's floor, parapets, light masts).
  Return the ground floor in `ground`, walls and columns in `solids`, the upper floors and roof in `levels`.
- Detail near, light far: the halls' interiors are built lazily when the eye comes within ~80 m.
- Budget: +1.0 ms in the set view, +2.5 ms inside a hall; tris in view under 1.5 M.
Order: plan and outline first (notes/halls.md with the measured plan), then exteriors, then the ground-floor interior,
then upper floors and roof. Log each step. DONE when the ground floor can be walked through from the mataf to an outer
wall, by day and night.

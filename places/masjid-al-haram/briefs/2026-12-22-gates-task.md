# Section: gates (port 8302). Read 2026-12-22-sections-common.md first.
Build the mosque's outside: the outer facades, the main gates (each with its real form: arches, gilded doors, the
two-minaret gate blocks), and the plazas round the mosque (marble paving, the big umbrella canopies of the plazas,
lamp posts, fountains/drinking points, walkways, the clock-tower complex's base where it meets the plaza on the south).
- You also own minarets.js: check every minaret's count, place and height against a plan and photos (the present
  mosque has 13 or more; record what you find with sources in notes/gates.md) and fix them; keep their look.
- The plazas are walkable at ground level: return their paving in `ground` and facades, walls, umbrella masts and
  railings in `solids`. Give the plazas' outline in your notes so the scene's walking bounds can grow to them.
- People on the plazas from src/lib/people.js (palette 'haram'), walking to and from the gates, few and cheap.
- Budget: +0.8 ms in the set view (most of this is seen far off from there), +1.5 ms on a plaza.
DONE when a visitor can walk out of a gate across a plaza and see the facades and minarets right, by day and night.

Seen by the orchestrator (fix in minarets.js): from the mataf the minarets show gaps of sky between the shaft and the
balcony tiers (the tiers float); every shaft must be one closed, continuous body from base to finial, checked against photos.

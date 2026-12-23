# Changelog

One entry per round of work, newest first. Add the entry in the same commit as the code change.

## 2026-12-23: the site map, one floor for both states
- **Changed:** the two states are no longer two floors of the map. It has one floor on the real land of the state on screen, and
  shows only that state's areas, roads and river; it changes with the era switch.
- **Checked:** phone 375×812, both states, full and corner map; the full map in 3D and 2D; the switch with the map open;
  console clean.
- **Reviewed by:** nobody yet beyond the owner's remark that the old map looked wrong on a phone.
- **Left:** nothing known on the map itself; unbuilt parts stay grey.

## 2026-12-23: pass 2, after the first independent review
- **What was missing:** compared with the satellite view and photos again; thickets, weeds, the pit's upright faces and the thin
  wall lines round the hall were added. Still missing: see README.md, "Known gaps".
- **Changed, today:** thickets and weeds; the Royal City pit at its real depth with upright earth faces and a ramp down, its house
  walls level on the floor, more rooms; only the walls and the 32 bases that the satellite view shows round the hall; brick
  showing through the plaster of the stumps; worn tracks; deeper courts.
- **Changed, about 500 BC:** guards and courtiers in the pleated Persian robe of the glazed friezes, with bow, quiver, headband or
  tiara; fluted shafts and leaf-ribbed bases at every distance; door leaves; painted bands in the rooms; daylight that comes
  in from the doors; rain streaks and building lifts on the great walls.
- **Reviewed by:** claude-opus-5-6, independent, on the first version (`reviews/2026-12-23-opus.md`: whole 5/6 today, 5/5.5
  complete). This pass has not been scored again yet. Codex: not needed since 23 Dec 2026.
- **Checked:** both eras by day and night, desktop and phone, console clean; walked down into the pit and from the king's rooms to the
  east court, and before that along the causeway and through today's courts. GPU at 2560×1600, set view by day, before the near
  shrubs were cut from 24 to 14 a kind: today 6.3 ms at least, 6.8 median; complete 5.7 and 6.3. Start-up 1.1 to 1.3 s. The era
  switch still moves a walker up to 2.7 m where the ground itself differs.
- **Left:** the bull capital's break and cracks, castle brick, relief on the friezes, the statue's folds and face, bare platform
  top, Acropolis terrace, town streets.

## 2026-12-23: first version, both eras
- **Changed:** the whole site, walkable and flyable, in two states. Today: the mounds from elevation data, the marked plan,
  column bases, the shelters, the bull capital, the boardwalk, the castle, the museum, the shrine of Daniel, the town and river.
  About 500 BC: the platform and causeway, the Apadana with its 72 columns, the residence with its courts and rooms, the
  glazed friezes, the Gate with the king's statues, the outer gate, the citadel, the Royal City, furnishings, braziers,
  people. Site map with a floor for each era.
  Also the Royal City excavation with its pits, the platform's steep edges and small remains, after a check against the satellite
  view (NOTES.md, "What is really there"). The scene opens at 09:10, with the sun on the portico.
- **Checked:** both eras by day and night, desktop and phone, console clean; walked from the north front through the hall to the east
  court. GPU at 2560×1600: complete 5.9 ms at least, 8.4 ms median, on a busy machine (load 29); start-up 1.5 s. Switching
  eras moves a walker up to 2.7 m up or down off the paved area, because the mound has worn away since. Not walked by the
  test yet: causeway, today's courts.
- **Reviewed by:** an independent Opus review follows; its file goes to `reviews/`.
- **Left:** see "Known gaps" in README.md; royal inscriptions, court dress, the older city.

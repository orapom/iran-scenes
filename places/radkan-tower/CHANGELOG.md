# Changelog

One entry per round of work, newest first. Add the entry in the same commit as the code change.

## 2026-12-26: no standstill while it opens, the picture the same
- **Changed:** the build goes in steps, with stops between its parts and inside the heavy ones (it was one piece), so the page stays alive meanwhile; nothing is built differently.
- **Measured** (phone emulated, processor slowed four times, one run each): longest stop 2.4 to 0.41 s.
- **Checked:** every shape and drawn sheet equal by checksum, old against new. Nothing new was built, so no review.

## 2026-12-22: first version
- **Changed:** the whole place, new. The tower outside and inside (chamber, stair, ledge, cone), fitted on five photographs; the enclosure with its
  gravel, apron, wall, fence and gate; the fields, road, farm and villages as they lie; the mountains from elevation data; people; seasons;
  night. Opening view: the winter solstice sunrise through both doors, by geometry alone; three named moments in the time bar. Explore mode on
  three floors and a site map.
- **After review:** a seam between two chamber walls let a strip of equinox sun through (found by ray test, closed); the inside is lighter by
  day, as in photos `o06`, `c24`, `c49`, and stays dark at sunrise; on upright phones the view looks lower, so that the sun clears the name card.
- **Reviewed by:** the builder and the scene's session, against photos `c12`, `c04`, `c05`, `o03`, `o06`, `o08`, `o11`, `c24`, `c49`. Codex: unavailable
  (usage limit until 28 December); the next pass must try again.
- **Left:** see README.md, "Known gaps": raised phones and winter hats for the people, the lit air at midsummer sunset, cracks of light in the cone,
  frame time on a quiet machine.

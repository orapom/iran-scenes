# Build round 7: inside the shrine of Imam Husayn
You are the only builder now. You are in the worktree root (`src/`, `places/`), on the newest main, where the outside is live. Read CLAUDE.md's rules for holy sites and for walkable places, then in
`places/bayn-al-haramayn/NOTES.md`: "Imam Husayn shrine, outside" sections 6, 7, 9 and "Imam Husayn shrine, inside" (all; section 13 is the plan, section 15 the state to build), `plans/husayn-inside.svg`, `plans/PLAN.md`.
Photos: `places/bayn-al-haramayn/refs/` (links; hi*, ho* codes, SOURCES.md says what each shows). OPEN the ones named for each part before and while you build; compare every shot with them.

Rules
- True plan and size where known; what is not known is built plainly, marked assumed in the file and in the log. Never invent an inscription: a text only if NOTES.md confirms it, whole and exact (take verses letter by letter from Tanzil,
  Uthmani or plain text, verse numbers in NOTES.md), drawn with `src/lib/shrine/naskh.js`; every other band carries flowers that cannot be taken for letters (as the vine band outside does).
- Deep respect: visitors stand, pray, walk; nobody climbs or lies; none stands in the zarih; no depiction of a holy person; nothing inside the zarih but light and the plain covered box.
- No names, no photos or textures from photos, no company marks. One thing per file with `meta` and `build(ctx)`, files under about 400 lines, in `src/scenes/bayn-al-haramayn/husayn-inside/`. Shared looks come from `src/lib/shrine/` (gold,
  mirror, marble, muqarnas, scallops); a needed option is added there backward compatible with a dated README line, and named in your log.
- Look at how `src/scenes/imam-ali-shrine/` (court, hall, arcades, chandelier) and `imam-reza-shrine` build and load theirs. Copy ideas, never files.
- The opening view and its cost (5-6 ms GPU at 2560x1600) must not change: the inside is built in short slices after the first frame or on approach, and hidden when it cannot be seen (a group per room with simple visibility by the visitor's cell).
  Inside: 8 ms at most at 2560x1600, few draw calls, instanced repeats, detail falling with distance.
- Explore mode: the visitor walks in from Bab al-Shuhada through the gate hall into the court and on, no gap, no invisible wall, right floor heights, own way back; roofs overhead keep the walker inside. Site map: `built: true` only for what is
  truly built; add rooms and a jump to each.
- Night and day both; inside, lamps are always lit.
- Test like a visitor: headless keys from the plaza to the innermost room and out again; shots at eye level at each stop, day and night, one phone shot; console clean.
- The Mac is shared by thirteen sessions, 14 GB disk: ONE browser at a time, port 8262, OUT=dist-bayn, no other builds, delete your trial pictures. No commit, push or publish, no agents: the orchestrator does that.
- Log to `../build/PROGRESS7-<part>.md`: per piece what was built, from which photo, assumed, checked; "DONE" last. Every stop must leave a building, publishable state. Finish properly rather than fast; no deadline, but end the part when its list is done.

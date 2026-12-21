**Orchestrator review 2 (Codex unavailable until its limit resets; 22 Dec 2026), of the pass-1 frames in
review/codex/nasir-al-mulk-today-*.jpg against refs r01, r05, r06, r07, r11, r13, r14, r16.**

SCORE: realism 5/10, accuracy 5/10. Pass 1 fixed the brown murk; now the frame reads as an evenly lit illustration,
not a photograph of a dim hall lit by low sun through glass.

1. **Light balance (worst).** The whole hall is lit evenly, so the vaults, walls and columns all sit near mid-grey and
   nothing glows. r07, r05, r06: the interior is dim (vaults and piers in deep shade), the windows are the brightest
   thing in frame (near-white cores with saturated edges, blooming), and the only strong light is the coloured
   sunlight. Fix: drop ambient/bounce by ~2/3, make the glass emissive (HDR, cores > 1 so bloom/tone-map burns them),
   keep the bounce tinted by the pools near them only. High.
2. **Sun pools too short and blotchy.** Ours are patches near the windows plus a stray block on the right wall.
   r07, r06: low morning sun throws long parallel streaks (8–15 m) across the carpets and up the column shafts, all
   at the same angle, and soft but distinct; faint shafts in the air (r07, r05). Fix: lower the sun to ~10–15° from the
   east through the window wall, project the real window pattern along that direction, add a cheap volumetric
   shaft (additive planes or a raymarch on a low-res buffer). High.
3. **Vaults too busy, bright and small in scale.** Every surface carries small saturated motifs at the same scale;
   box projection stretches and seams them (top right). r01, r13, r16: the bay vaults are mostly banna'i (buff brick
   with dark blue/black/turquoise lozenges and stars) at a larger scale and darker; the pink floral roundels belong
   only in the shallow domes over the middle aisle. Fix: two materials (banna'i for arches/bay vaults, pink floral for
   the domes), larger tiles, lower saturation, UVs per face (no box projection). High.
4. **Windows sit flat on the wall.** r14, r05, r07: each window is in a deep pointed-arch brick recess (~1 m), between
   thick piers, with the orosi set back; the glass is mostly simple coloured panes (red, blue, yellow, green) in a
   wooden grid with a lattice fan/rosette head, not star medallions everywhere. Fix: recesses with soffits, simpler
   panes, keep the rosette heads. High.
5. **Columns too pink and clean.** Ours are salmon; r06, r01, r08: pale cream-grey limestone, with warm colour only
   where the sun hits. Lower the twist ridges' contrast slightly; the impost block is too tall. Medium.
6. **Carpets: too many teal tile lanes and big medallions.** r07, r11: nearly wall-to-wall red carpets with small
   dense field patterns; tile shows only in thin strips and at the edges. Medium.
7. **Grey boxes between the windows** (the dado) read as cabinets. r05: a plain stone dado flush with the wall. Low.
8. **Ceiling geometry** at the top right shows crossing slabs and a gap. Close it. Medium.

FACTS: none new; keep the layout (2 rows × 6 columns, 7 bays).
KEEP: the twisted column modelling and capitals; the camera; the rosette window heads.

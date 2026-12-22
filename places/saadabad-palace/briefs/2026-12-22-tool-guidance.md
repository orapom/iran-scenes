# Tool guidance for saadabad-palace (from the iran-scenes orchestrator, 22 Dec 2026; final rule after the ferdowsi-trial report)

- three.js stays the renderer; sculta + Blender + MaterialCraft + KTX2 form one pipeline, each for what it is best at.
- **sculta**: hard-edged measured architecture: mouldings, cornices, capitals, balusters, columns, arches, carved panels
  (stay under its 2,048-call limit; overlap touching solids ~3 cm). Copy src/scenes/imam-reza-shrine/sculta/
  (generator -> .sculta -> GLB -> convert.mjs -> lazy load.js).
- **Blender** (/opt/homebrew/bin/blender, scripted, headless): soft/organic and sculpted forms: statues (the bronze boots),
  reliefs, plaster ornament, chandeliers, drapery, weathering; bake high detail to light meshes + normal/AO maps; LODs.
  Copy ~/p/iran-scenes-work/ferdowsi-trial/ scripts once its REPORT.md exists.
- **MaterialCraft** (MCP; worker needs `mcp__materialcraft` in --allowedTools): procedural PBR materials (marble incl. the
  green marble, limestone, plaster, painted ceilings, parquet, carpet patterns), 2K-4K, exported to KTX2; never from photos.
- **Plain code**: terrain from DEM, layout and instancing, trees via shared libs, lighting, anything simple and boxy.
  People, birds, sky from src/lib/.
- Publish each checked part with tools/work/publish-part.sh; Codex review (tools/work/codex-review.sh) before each pass.

## Lessons from the ferdowsi-trial so far (interim, 22 Dec 2026)
- Blender scripts to copy: src/scenes/tomb-of-ferdowsi/blender/{sdf-export.mjs, statue.py, render.py}. Pipeline: SDF in node ->
  PLY parts -> Blender headless: join, voxel remesh, numpy "sculpt" (masks, Laplacian smoothing, grab, displacement) -> lod0
  remesh + DECIMATE (~38k) -> lod1 (~7.5k, keep UVs) -> bake normal + AO (Cycles, Metal GPU) -> GLB + PNG maps; render.py renders
  from the photo angles for side-by-side checks. Fast run 1-4 min, full 10+ min.
- Blender pitfalls: quadriflow_remesh hangs headless (don't use); smart_project on a noisy decimated mesh gives confetti UVs
  (unwrap a smoothed twin with the same topology, copy its UVs); AO selected-to-active bakes black when low lies on high (bake
  AO to the high mesh's vertex colours with the low meshes' ray visibility off, then bake EMIT onto the low mesh); fine-cell SDF
  noise becomes crumbs (smooth per region); thin parts bake black with a wrong cage (cage ~8 mm, max ray ~2 cm); PLY import
  forward Y / up Z, rotate X +90 before glTF export (export_yup).
- MaterialCraft: check outputs_export's write root first (agent_folders). tile_generator pattern 1 is image input (black): use
  2 = square. In command_batch, graph.node.param takes "id", not "node". 2D previews: view_render view=2d node=<id>. Marble
  recipe: warped fbm -> gradient_map with narrow grey keys for veins; tile_generator luminance_random for block tone, a copy at 0
  for joints; leaks, spots for pits; height -> normal; hbao -> AO.
- Final verdict: ~/p/iran-scenes-work/ferdowsi-trial/REPORT.md (read it if it exists).

<!-- Orchestrator review: a section of masuleh/TASK.md (file date 2026-12-16) -->

# REVIEW after pass 4 (a short pass 5; the houses are good and live, keep them)
1. MUST FIX: at device pixel ratio 1 (1280x800 and 1920x1080 at DPR 1) the trees inside the village are pale, speckled dots, and the near foliage at the bottom is noisy grain: see refs/live-1x.png. At DPR 2 they look fine. Cause is probably thin alpha-tested leaves without coverage-preserving mips or filtering, or the far option picking the wrong detail. They must be solid, dark, natural crowns at DPR 1 and 2. Check both, day and night, desktop and phone.
2. Walls by day are too evenly yellow-ochre: vary towards the greyer, weathered tones of the photos, with a few cream ones.
3. Fewer perfectly clean boxes: wires, flower pots, dishes, tin patches, as your own report lists. Cheap, instanced.
4. Frame at most 10 ms and start-up at most 1.5 s (now 10.6 ms and 1.67 s).

# Arg-e Karim Khan · Shiraz

| Element | Evidence |
| --- | --- |
| Nominal plan | 124.8 m east–west × 93.6 m north–south. The courtyard is 93.6 m × 72.8 m. |
| Walls | 12 m high. The structural study reports 3.0 m thick at the base and 2.8 m at the top. |
| Towers | About 12 m in diameter. Published heights differ between 14 m and 15 m. The model uses the 15 m envelope. |
| Geographic footprint | The mapped roof outline is slightly skewed and the local east axis is at about 130° true azimuth. The scene uses the fort's nominal axes. |
| Courtyard | Three columned iwans, a 3.90 m axial water channel, a broad basin at its west end, paired side pools and citrus plots. The southeast wing contains the bathhouse. |
| Appearance | Buff and ochre brick above pale ashlar, raised brick ornament on the towers, the southeast tower's lean, a pale stone entrance frame, and the rectangular seven-colour tile panel above it. |

The model uses the published dimensions for the main enclosure and photographic proportions for undocumented details such as the lean, gate trim, ornamental profiles, windows, planting and roof elements. The bathhouse includes its roof and cupolas and the interconnected ground-level rooms below. The circular towers include their exterior and open upper ramparts. The tile scene and masonry textures were drawn using the photos as references, with colours estimated under daylight.

- [Encyclopaedia Iranica, architectural description and dimensions](https://www.iranicaonline.org/articles/arg-e-karim-khan/)
- [International Journal of Civil Engineering, structural measurements and plan](https://doi.org/10.1007/s40999-016-0086-2)
- [OpenStreetMap, mapped outline, streets and buildings around](https://www.openstreetmap.org/relation/1082541): map data © OpenStreetMap contributors, ODbL 1.0
- [Survey of the courtyard landscape, modern field measurements and plan](https://nbsh.basu.ac.ir/article_3527.html)
- [Street-level photograph of the settled tower and lower masonry](https://blog.quintinlake.com/2010/08/08/arg-of-karim-khan-photographs-of-iranian-architecture-part-1/)
- [Drone photograph, courtyard and roofs](https://soraya.news/fa/news-details/120429/)
- [Tilted aerial view, plaza and exterior walls](https://shiraztahlil.ir/17720/)
- [Wikimedia Commons, exterior and courtyard image set](https://commons.wikimedia.org/wiki/Category:Karim_Khan_Citadel)
- [Architectural plan of the citadel and hammam, marked 1:500](https://commons.wikimedia.org/wiki/File:پلان_حمام_کریم_خان.jpg)
- [Conservation study, Figure 4 ground plan and wall-painting samples](https://journal.richt.ir/kcr/files/site1/user_files_2cf6e2/zoromoto-A-10-149-2-081f61b.pdf#page=5)
- [Hammam interior photographs](https://commons.wikimedia.org/wiki/Category:Karim_Khan_Hammam)
- [Painted plaster and vaulting in a west room](https://commons.wikimedia.org/wiki/File:Karim-Khaan_Citadel_-_ceiling_and_wall_of_one_of_the_west_rooms.jpg)
- [Courtyard, pool and windcatcher](https://commons.wikimedia.org/wiki/File:Courtyard_of_Karim_Khan_Citadel_Shiraz.jpg)
- [Entrance close-up](https://commons.wikimedia.org/wiki/File:Arg_of_Karim_Khan,_Shiraz_02.jpg)
- [Seven-colour panel close-up](https://commons.wikimedia.org/wiki/File:Arg_of_Karim_Khan,_Shiraz_03.jpg)

## Scene and geometry

The Iran Scenes route is `/arg-karim-khan/`. Use `?view=aerial`, `?view=gate`, `?view=garden` or `?view=footing` to select a reference viewpoint. The scene also uses the project's day and night modes and walking and flying controls.

Use `?view=bath&explore=1` for the octagonal changing room, `?view=warm&explore=1` for the four-column warm room, or `?view=rooms&explore=1` for a west residential suite. From the courtyard the bath entrance is at the southeast end of the east wing. Climb the steps inside any entrance bay to enter a wing; rooms, passages, talars and corner halls connect. A stair behind the west talar leads to the roofs and the wall-walk (explore level `roof`). The site map (`sitemap.js`) lists every place and what is not built yet.

The two published plans fix the main room adjacencies and the southeast placement of the bath. The warm room has a shallow reservoir recess interpreted from photographs. Stair elevations, some door positions, the alignment of the entrance through the vestibule, and the restored ornament outside the photographed surviving areas are estimates. The palace reconstruction covers the ground-floor suites in the west, north and south wings.

## Restoration-era details

The channel uses the surveyed 3.90 m width and 1.40 m side walks. The stepped forecourts between the orchard beds and façades follow the modern plan and overhead photographs. Pot count and fountain flow are visual estimates. A separate water feature in the southwest service court, roof covers, and the exposed northeast lightwell follow the photographic footprint. The colors of the roofs and water vary across the references.

The leaning southeast tower has a curved opening in the plaza to show the exposed foundation, rubble retaining masonry, and stone steps. The plan profile is traced proportionally from the overhead image. The depth, the steps and the weathered brick patches are estimates from photographs. The town around follows OpenStreetMap's outlines and photos of its nearest buildings (see `places/arg-karim-khan/README.md`). In the hammam, large stone flags and procedural painted dome bands follow the surviving surfaces in the interior photographs. The pigment tones and lost infill remain interpretive.

The original Sculta geometry is `sculta/citadel.sculta`. The build script writes the Sculta source and the packed browser geometry from the same dimensions.

```sh
node src/scenes/arg-karim-khan/sculta/build.mjs
node tools/build.mjs arg-karim-khan
```

The portable GLB embeds the base-colour and normal textures. The offline viewer includes the browser scene's lighting and atmospheric effects.

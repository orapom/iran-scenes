# Arg-e Karim Khan · Shiraz

| Element | Evidence |
| --- | --- |
| Nominal plan | 124.8 m east–west × 93.6 m north–south. The courtyard is 93.6 m × 72.8 m. |
| Walls | 12 m high. The structural study reports 3.0 m thick at the base and 2.8 m at the top. |
| Towers | About 12 m in diameter. Published heights differ between 14 m and 15 m. The model uses the 15 m envelope. |
| Geographic footprint | The mapped roof outline is slightly skewed and the local east axis is at about 142° true azimuth. The scene uses the fort's nominal axes. |
| Courtyard | Three columned iwans, an east–west water axis and two basins, citrus plots, and the bathhouse toward the southeast. |
| Appearance | Buff and ochre brick above pale ashlar, raised brick ornament on the towers, the southeast tower's lean, a pale stone entrance frame, and the rectangular seven-colour tile panel above it. |

The model uses the published dimensions for the main enclosure and photographic proportions for undocumented details such as the lean, gate trim, ornamental profiles, windows, planting and roof elements. The bathhouse is represented by its roof and cupolas. The circular towers include their exterior and open upper ramparts. The tile scene and masonry textures were drawn using the photos as references, with colours estimated under daylight.

- [Encyclopaedia Iranica, architectural description and dimensions](https://www.iranicaonline.org/articles/arg-e-karim-khan/)
- [International Journal of Civil Engineering, structural measurements and plan](https://doi.org/10.1007/s40999-016-0086-2)
- [OpenStreetMap, mapped outline](https://www.openstreetmap.org/relation/1082541)
- [Drone photograph, courtyard and roofs](https://soraya.news/fa/news-details/120429/)
- [Tilted aerial view, plaza and exterior walls](https://shiraztahlil.ir/17720/)
- [Wikimedia Commons, exterior and courtyard image set](https://commons.wikimedia.org/wiki/Category:Karim_Khan_Citadel)
- [Courtyard, pool and windcatcher](https://commons.wikimedia.org/wiki/File:Courtyard_of_Karim_Khan_Citadel_Shiraz.jpg)
- [Entrance close-up](https://commons.wikimedia.org/wiki/File:Arg_of_Karim_Khan,_Shiraz_02.jpg)
- [Seven-colour panel close-up](https://commons.wikimedia.org/wiki/File:Arg_of_Karim_Khan,_Shiraz_03.jpg)

## Scene and geometry

The Iran Scenes route is `/arg-karim-khan/`. Use `?view=aerial`, `?view=gate` or `?view=garden` to select a reference viewpoint. The scene also uses the project's day and night modes and walking and flying controls.

The original Sculta geometry is `sculta/citadel.sculta`. The build script writes the Sculta source and the packed browser geometry from the same dimensions.

```sh
node src/scenes/arg-karim-khan/sculta/build.mjs
node tools/build.mjs arg-karim-khan
```

The portable GLB embeds the base-colour and normal textures. The offline viewer includes the browser scene's lighting and atmospheric effects.

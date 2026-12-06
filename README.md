Warning: Complete slop. I haven't read a single line of this repo. -Jacob

# Petalwake

*A broom, an island, a good wind.*

Petalwake is a small browser game about flying low and fast over flower meadows, sea cliffs and
open water, and about what the air does behind you. The broom sheds a simulated pair of wake
vortices, and the world answers to them: petals are wound up and carried along, grass is laid
over, spray is torn off the sea, and the flowers you pass are left with fewer petals, the faster
you went by.

The island has people on it. Larkhaven is a harbour town of about a hundred hand-modelled
buildings on the south shore; Cairnwick is a village on the northern cliffs; farms, mills and a
beacon stand out in the meadows. A quarter of the buildings have somewhere high to set down: a
tower gallery, a roof terrace, a lighthouse walk. Land there to deliver the parcel you are
carrying and pick up the next.

**Play it: <https://petalwake.non.io/v2>** (a desktop browser with WebGL2; the first load is about 95 MB).
The first version, from before the towns, is still at <https://petalwake.non.io>.

![Sprinting over the meadow with petals wound into the wake](screenshots/meadow_wake.jpg)

<p>
  <img src="screenshots/island.jpg" width="49%" alt="The island from out at sea">
  <img src="screenshots/sea_spray.jpg" width="49%" alt="Spray torn off the water behind the broom">
  <img src="screenshots/fjord_waterfall.jpg" width="49%" alt="The fjord and its waterfall">
  <img src="screenshots/meadow_track.jpg" width="49%" alt="Three passes at three speeds: the faster the pass, the more petals are gone">
  <img src="screenshots/lighthouse.jpg" width="49%" alt="The lighthouse on its sea stack">
  <img src="screenshots/stone_circle.jpg" width="49%" alt="Standing stones in the meadow">
</p>

![Larkhaven from the sea](screenshots/larkhaven_harbour.jpg)

<p>
  <img src="screenshots/larkhaven_square.jpg" width="49%" alt="The market square in Larkhaven">
  <img src="screenshots/larkhaven_above.jpg" width="49%" alt="The square, the walled orchard and the Crown on its hill">
  <img src="screenshots/landing_approach.jpg" width="49%" alt="Coming in to land on the Star-gazer's Tower, its gallery lit up">
  <img src="screenshots/landing_landed.jpg" width="49%" alt="Landed on the Couriers' Guild, over the market square">
  <img src="screenshots/delivery_beacon.jpg" width="49%" alt="A gold light over the tower the parcel is for">
  <img src="screenshots/kickflip.jpg" width="49%" alt="A kickflip along the quay">
  <img src="screenshots/cairnwick.jpg" width="49%" alt="Cairnwick, the village on the northern cliffs">
  <img src="screenshots/farmstead.jpg" width="49%" alt="A farm and its orchard out in the meadows">
  <img src="screenshots/place_kettle_pools.jpg" width="49%" alt="The Kettle Pools, one of twelve hidden places">
  <img src="screenshots/shore_crabs.jpg" width="49%" alt="Crabs on the south beach">
</p>

## Controls

| | |
|---|---|
| <kbd>W</kbd> <kbd>S</kbd> or <kbd>↑</kbd> <kbd>↓</kbd> | dive, climb |
| <kbd>A</kbd> <kbd>D</kbd> or <kbd>←</kbd> <kbd>→</kbd> | bank |
| <kbd>Shift</kbd> | ride the gust (boost) |
| <kbd>Space</kbd> | ease up (brake) |
| <kbd>Space</kbd> <kbd>Space</kbd> | land, when a landing place lights up near you; <kbd>Space</kbd> again to take off |
| <kbd>Q</kbd> | kickflip, once you have caught ten wind seeds |
| <kbd>J</kbd> | the journal of treasures found |
| Mouse | click the view to steer with it; left button boosts, right button brakes |
| <kbd>C</kbd> | camera: chase, low, far |
| <kbd>I</kbd> | invert pitch |
| <kbd>P</kbd> | hide the HUD |
| <kbd>M</kbd> | mute |
| Gamepad | left stick steers, right trigger or A boosts, left trigger or B brakes |

There is no way to fail. A dive rounds itself out and lands with a bounce, walls push you off, and
the wind turns you home if you wander too far out to sea. Glowing wind seeds are scattered along
the island's best lines; catching one tops up the gust.

There is always one parcel to deliver. A gold light stands over the tower it is for, and the
compass points the way: sometimes a hop across town, sometimes a flight to the other end of the
island. Twelve odd places are hidden around the coast and the hills, each with its own plants and
a treasure to find; the journal keeps hints for the ones you have not found. Down on the shore,
the rocks are crusted with barnacles and the crabs run for it when you come by.

## Run it locally

There is no build step: the page loads ES modules straight from `src/`.

```bash
python3 tools/serve.py
```

Then open <http://localhost:6280>. Any static file server works just as well (it has to be served
over HTTP; opening `index.html` from disk will not load the modules).

Options in the URL: `?q=low|medium|high` sets the meadow density, `?dpr=1.5` sets the pixel ratio,
`?noscale` turns off the automatic resolution scaling, `?play` skips the title screen.
The default clouds are Takram's island-wide volumes, using the `petalwake` preset at 0.60×
resolution with temporal upscaling. `?clouds=low` draws them at 0.34× with fewer samples and
`?clouds=takram` is an alias for the default mode. `?q=low` selects the lower tier unless
`?clouds=high` is explicit. Automatic scaling can lower the cloud tier before lowering the rest of
the scene's resolution. `?clouds=off` leaves the baked sky and the original ground shading;
`?clouds=legacy` switches to the previous local volumes, including the broom's wake and the cloud
interior effects. `?cloudpreset=official` uses Takram's Basic-story parameters at full resolution;
`?cloudpreset=previous` restores the first island-wide integration for comparison.

`?cloudlab` opens the visual review bench. It provides all three presets, independent switches for
the Takram layers and the baked cumulus/cirrus, weather/shape/light controls, quality and neutral-
grade toggles, fixed cameras, JSON export and screenshots into `.shots/`. Only one cumulus system
is shown by default; the baked decks can be added back independently for comparison.

With `?debug` in the URL, `PW.takram` exposes the active Takram renderer. In legacy mode,
`PW.cloudfield.cells()` lists the cloud cells, `PW.cloudfield.sample(x, z)` and
`PW.cloudfield.debugShadow(x, z)` give the weather and the shade at a point, `PW.clouds.enter(i, m)`
puts the broom `m` metres upwind of cell `i`, `PW.clouds.lookBack(s)` looks back down the tunnel it
has just cut, `PW.clouds.stats()` reports the pass, `PW.clouds.wakeDebug(true)` dyes the carved cloud
and `PW.clouds.setQuality()` changes the tier.

It has been developed and checked in Chrome only.

## Languages

The game is in Simplified Chinese (`zh-CN`) by default and can be played in English. The picker in
the corner of the title screen switches and remembers the language; `?lang=en` in the URL overrides
it for one visit.

The text lives in `src/i18n/`: a key is the English line itself (or a short id where it carries
markup), and `zh-CN.js` gives the wording for it, so anything a pack leaves out shows in English.
To add a language, copy `zh-CN.js`, translate, and list it in `src/i18n/index.js`. Names that come
out of the game's data (places, treasures, towns, landing pads) are translated the same way, keyed
by the English name in `assets/`.

## How it works

Everything is vanilla JavaScript on [three.js](https://threejs.org) r187 (WebGL2), with custom
shaders for nearly all of it.

- **The wake** ([src/fx/vortex.js](src/fx/vortex.js)). A ring of 256 cross-sections is laid down
  behind the broom, each holding a counter-rotating pair of vortex cores. The cores drive each
  other and their mirror images under the ground, so the pair sinks and then runs apart along the
  deck; they fatten and weaken with age, drift on the wind, and are shed unsteadily so no two
  stretches are alike. The ring starts tight at the broom and opens up behind it.
- **What the wake does.** Particles (petals, leaves, spray, grit) sample the vortices on the CPU
  ([src/fx/particles.js](src/fx/particles.js), [src/fx/windfx.js](src/fx/windfx.js)). The same
  trail is drawn as a ribbon into two top-down maps: a scrolling field that grass, flowers, trees
  and water read to lean, thrash and foam ([src/fx/wake.js](src/fx/wake.js)), and an island-wide
  map of how many petals each spot has lost ([src/fx/strip.js](src/fx/strip.js)).
- **The meadow** ([src/world/meadow.js](src/world/meadow.js)). Grass and flowers are placed on the
  GPU around the camera. Flowers form one continuous field that thins by rank with distance, and
  drop their petals one at a time as the map above fills in.
- **The island** ([src/world/terrain.js](src/world/terrain.js),
  [tools/terrain/bake.py](tools/terrain/bake.py)). A 6 km square heightfield, 4096 samples a side,
  baked offline: stratified sea cliffs, a fjord, droplet erosion, a river and its waterfall, flower
  drifts, and the light and shadow maps. It is drawn as a CDLOD quadtree with stochastic texture
  sampling to hide tiling.
- **Sea, river, sky** ([src/world/water.js](src/world/water.js),
  [src/world/river.js](src/world/river.js), [src/world/clouds.js](src/world/clouds.js)). Gerstner
  swell with shore surf and reflections. Ray-marched cumulus and high cirrus are baked at load
  and drift at different speeds over the island. The sea and river reflect both moving layers.
- **Island-wide clouds** ([src/world/takram-clouds.js](src/world/takram-clouds.js)). Takram's original
  RGB weather map drives low clouds, taller cumulus and a thin upper layer. They drift with the wind
  and are clipped against the world depth, including on reverse-depth devices. The `petalwake` preset
  opens out the weather and balances sky light for the island's palette; `official` and `previous`
  are comparison profiles. Baked cumulus and cirrus are isolated by default and can be enabled in
  Cloud Lab. Legacy weather-map ground shadows are disabled in this mode rather than shadowing clouds
  that are not there. Takram-driven ground shadows, water reflections and wake tunnels are not yet
  implemented, and its cloud interior effects are not yet unified with the legacy gameplay weather.
- **Legacy local clouds** ([src/world/cloudfield.js](src/world/cloudfield.js),
  [src/world/cloudvolume.js](src/world/cloudvolume.js), [src/fx/cloudfx.js](src/fx/cloudfx.js)).
  The clouds you can fly through are volumes, not backdrop. A tileable 512² weather map says where
  each cloud stands, how high its base and top are, and how much cloud lies between each patch of
  ground and the sun: the map drifts downwind, and its second layer holds the cells that are anchored
  to the land, such as the cap on the summit. The clouds themselves are ray-marched at half
  resolution (0.34× on the low tier) through the 40–900 m slab of air they live in, clipped against
  the scene depth and composited over the world; they thin out between 4.5 and 6.5 km and hand the
  horizon to the baked deck. The same map throws the cloud shadows on the ground and gives the sea
  and river their reflections of the clouds overhead. The broom's wake tears a tunnel through any
  cloud it crosses, along its last 24 wake stations, which rolls at the rim and closes as the wake
  ages. Inside a cloud the camera is unsteady, the wind is muffled, the direct sun on the rider drops,
  mist comes off the wake's cores and the lens keeps a few drops for a second or two afterwards. All
  of it follows one number, `PW.clouds.inside`.
- **The towns** ([src/world/town.js](src/world/town.js), [tools/town](tools/town)). Every building
  is a short Python script that models it in Blender with a small kit of parts (walls with real
  openings, stepped-course roofs, galleries, chimneys, signs): see
  [tools/town/README.md](tools/town/README.md). A layout script seats them along hand-drawn
  streets, the terrain is cut and filled to suit (the quay, the harbour basin, the moles), and the
  lot is packed into quantised chunks with three levels of detail, a baked sun shadow map per
  town, and a height grid for collisions.
- **Errands** ([src/game](src/game)). Landing places, the approach and the dismount, deliveries,
  and the kickflip.
- **Hidden places and shore life** ([src/world/places.js](src/world/places.js),
  [src/world/shore.js](src/world/shore.js)). Twelve dressed sites with a treasure each; barnacles,
  weed and crabs along the coast.
- **Flight and camera** ([src/player/flight.js](src/player/flight.js),
  [src/player/camera.js](src/player/camera.js)). An arcade model tuned for skimming; the chase
  camera closes in when you slow down and pulls back when you sprint.
- **Frame** ([src/core/pipeline.js](src/core/pipeline.js)). HDR with MSAA, camera motion blur with
  the rider and particles drawn sharp on top, bloom, god rays, a light lens pass and tonemapping.
- **Sound** ([src/audio/audio.js](src/audio/audio.js)). Synthesised in the browser; no audio files.

## Layout

```
index.html          the page, the title screen and the HUD
src/                the game
  core/             shared uniforms, the frame pipeline
  world/            terrain, meadow, water, river, sky, clouds, props, seeds, towns, places, shore
  player/           flight model, camera, input, the rider
  game/             landing, deliveries, the kickflip
  ui/               the journal
  fx/               wake vortices, wake maps, particles, wind effects
  shaders/          GLSL shared by every material
  audio/            procedural sound
assets/             what the game loads: baked terrain, models, textures
vendor/three/       three.js r187, copied unmodified from the npm package
tools/
  serve.py          dev server (no caching, optional frame capture)
  terrain/bake.py   builds everything in assets/terrain
  town/             the building kit, one script per building, layout, terrain fitting, packing
  shore/            builds the little kit of shells, weed, boulders and crabs
  places/           lays out the hidden places
  gen/              concept art, models and materials from fal and Meshy
  blender/          turns generated meshes into game assets
screenshots/
```

## Rebuilding the island

The world is defined in `tools/terrain/bake.py`; change it there, not in the game.

```bash
python3 -m venv tools/.venv
tools/.venv/bin/pip install -r tools/requirements.txt
tools/.venv/bin/python tools/terrain/bake.py 4096 --keep-props
```

A bake takes a little over a minute. `--keep-props` keeps trees, stones and boulders where they
are; leave it off to scatter them afresh.

## Rebuilding the towns

Buildings and street furniture are modelled by the scripts in `tools/town/buildings` and
`tools/town/props`, run inside Blender (5.2):

```bash
/Applications/Blender.app/Contents/MacOS/Blender -b -P tools/town/make.py -- h_inn --render --blend
```

That writes the mesh the game uses to `art/town/build`, a preview picture and a `.blend` file to
open. `tools/town/layout.py` says where everything stands. After changing either:

```bash
tools/town/build.sh
```

plans the lots, fits the ground and packs `assets/town`. `MODELS=1 tools/town/build.sh` runs every
building script through Blender first (a few minutes), which a fresh clone needs once since
`art/` is not in the repository. Fitting the ground always starts from the untouched island bake,
kept in `art/terrain_base`; on a fresh clone, bake the island first (above) so that the copy it
takes is a clean one.

## Regenerating the art

The rider, the trees and stones, and the pieces of the hidden places were generated, not modelled by hand: concept images from fal
(`nano-banana-pro`), meshes from Meshy (`meshy-7.1`, image to 3D), ground and rock materials from
fal (`patina`), then cleaned up, weighted for wind and exported with the Blender scripts. The
scripts in `tools/gen` read `FAL_KEY` and `MESHY_API_KEY` from the environment. Their raw output
goes to `art/`, which is not in this repository (it is about 250 MB); the processed results in
`assets/` are.

## License and credits

Petalwake is released under the MIT License: see [LICENSE](LICENSE).

- [three.js](https://threejs.org) r187, MIT. See [vendor/three/LICENSE](vendor/three/LICENSE).
  It bundles the meshoptimizer decoder (MIT, Arseny Kapoulkine).
- [Takram Three Geospatial](https://github.com/takram-design-engineering/three-geospatial), MIT,
  for the island-wide cloud renderer. See [asset and bundle notes](vendor/takram/README.md).
- Fraunces and Karla, loaded from Google Fonts, SIL Open Font License.
- Models and materials generated with [Meshy](https://www.meshy.ai) and [fal](https://fal.ai).

## How it was made

Petalwake was built in a day with [Claude Code](https://claude.com/claude-code) (Claude Fable 5.2)
from a short brief and a reference clip for the mood, then tuned over a few rounds of play-testing
notes. The towns, the deliveries, the hidden places and the shore life were added the next day,
with the buildings modelled by a handful of helper agents working two at a time. The code, the
shaders, the terrain bake and the asset pipeline were written by the model; the art was generated
with the services credited above, apart from the buildings, which are modelled in code.

## 内部静态站部署

快手内网的 [Petalwake 站点](https://petalwake.frontend-cloud.corp.kuaishou.com/) 使用 frontend-cloud 托管。地形、城镇和角色等七个大文件存放在 Appwrite 项目 `petalwakeassets` 的 `gameassets` 存储桶。游戏通过站点同源的 `/v1/storage/` 地址加载它们。

运行 `python3 tools/package_frontend_cloud.py <新的产物目录>` 生成 `dist/`、`uploads/` 和 `manifest.json`。清单的 `id` 根据原文件内容生成。用 `appwrite-cf storage create-file --bucket-id gameassets --file-id <id> --file <上传文件>` 上传新增内容后，运行 `npx -y --registry https://npm.corp.kuaishou.com @codeflicker/frontend-cloud-cli@latest deploy --dir <产物目录>/dist` 发布站点。发布记录见 [CHANGELOG.md](CHANGELOG.md)。

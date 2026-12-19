# Puu Forest Walk

**[Open the walk](https://akkauppi.github.io/puu-forest-walk/)** · needs a browser with WebGL 2

![A birch trunk and mixed boreal forest by a lake, rendered in the browser](docs/walk.png)

A demo exploring how to **encode and render simulated tree growth** in a browser. You walk a 141 m trail through a boreal forest of 548 trees and can scrub through their lives, from planting to maturity, forwards and backwards.

**Look for the young Scots pine just left of the trail.** At the opening view it has grown for three flushes, while the pine on the right has grown for 48. Click either tree to see its age, height and shape. Rewind past flush 45 and the younger pine disappears.

The trees are not modelled by hand or generated from a shape grammar. They come from Puu, a tree growth simulation in which form emerges from light competition, carbon allocation and shedding. Each species was grown once, and its whole history was recorded. This repository holds the browser player and those recordings, not the simulator.

## What it explores

- **Growth as data.** Each recording stores 61 growth states ("flushes") of one tree: every branch ring, foliage spray and shoot over time, including the ones that are later shed. Seven species: Scots pine, Norway spruce, silver birch, downy birch, aspen, black alder and rowan.
- **Growth on the GPU.** The player never rebuilds geometry on the CPU while you watch. Ring and shoot tracks are packed into half-float textures, and the vertex shaders place every vertex for the current, possibly fractional, moment. Playback is smooth and reversible.
- **A mixed-age forest.** The timeline counts growth steps for the forest as a whole. Each tree starts at flush 0, 6, 15, 26, 37 or 45, chosen deterministically from its position. Trees of the same species and planting date share instanced draws, with three levels of detail and per-shoot culling near the camera.
- **One look on two engines.** The scene and shaders were authored in Godot. A narrow translator converts those shaders for Three.js. In the [even-aged reference scene](https://akkauppi.github.io/puu-forest-walk/?even), the browser frames matched the native Godot frames to within 0.56 on a 0–255 scale, averaged over 11 views.

### Recording format

Each tree file starts with the `PUF4` marker and a little-endian 32-bit expanded size. A zlib stream holds length-prefixed blocks, beginning with a JSON header. A compact table stores each shoot once, and time batches refer to its table entry by index.

Sparse keyframes are relative to the parent ring or supporting segment, so branches and shoots stay attached at every quality setting. Eight-byte ring records carry orientation, bark distance, branch order and flags. The vertex shader builds the branch tubes from these records and the decoded poses.

The bake quality sets an angular tolerance for position and a fractional tolerance for radius or scale. The seven recordings take **3.14 MB** at the shipped 0.6°/0.75% setting, down from **11.54 MB** in PUF3. Across 44 frames compared with the 0.05°/0.1% PUF4 reference, the mean absolute RGB error was 0.168 on a 0–255 scale and the 99th-percentile pixel error was 3.

The recordings were baked by the private Puu tools.

## Controls

| Action | Desktop | Touch |
|---|---|---|
| Look | drag, or right click to lock the pointer | drag |
| Walk, jog | WASD, Shift | thumbstick |
| Follow the trail | G | |
| Rise into the canopy, return | V, R | |
| Play growth | Space | |
| Step through flushes | Q, E | |
| Planting, final recording | Home, End | |
| Inspect a tree | click it | tap it |
| Hide controls, mute, settings | H, M, F1 | |
| Fast quality, timing, full screen | F2, F3, F11 | |

Graphics quality ranges from Fast to Max. Max is opt-in for powerful GPUs, with finer detail, longer detail reach, supersampling and higher-resolution shadows.

Use `?tour` for a guided walk, `?quality=fast` on slower machines, `?mute` to start silent or `?even` to plant all trees together.

## Esplanadi

**[Explore Esplanadi](https://akkauppi.github.io/puu-forest-walk/esplanadi/)** in Helsinki from a low orbit, a free drone or a walk between the limes. The demo places trees grown by Puu at real tree-register locations, with 493 central trees and 6,417 outer trees. Seasons follow real Helsinki weather years, and the 2017 city can be viewed with its original summer trees. The city assets were prepared with private tools.

Drag to look around, use WASD or the on-screen arrows to move, E/Q to climb or descend, Shift to speed up and H to hide controls. Choose a fixed view or Park orbit. Select a July–June weather year, scrub the date or play a year. Grow replays the trees toward their register sizes. The age slider rewinds the trees together. Select 2017 trees to load the original summer city on demand. Auto starts at Balanced, and Max is opt-in.

### Data and interpretation

Adapted from [City of Helsinki, Helsinki 3D reality mesh 2017](https://www.hel.fi/en/decision-making/information-on-helsinki/maps-and-geospatial-data/helsinki-3d), [Urban tree database of the City of Helsinki](https://avoindata.suomi.fi/data/en_GB/dataset/helsingin-kaupungin-puurekisteri) (16 December 2026), city building footprints and public-area data, and [Finnish Meteorological Institute open data (Helsinki Kaisaniemi weather)](https://en.ilmatieteenlaitos.fi/open-data), all under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The 3D mesh and tree data were modified (cleaned, simplified, trees replaced). Tree ages and seasonal appearances are estimates.

| Stand-in genera | Puu species |
| --- | --- |
| Malus, Syringa, Crataegus, Cornus, Corylus, Euonymus | Salix caprea |
| Ulmus, Magnolia, Carpinus, unidentified broadleaves | Tilia cordata |
| Aesculus, Fagus | Acer platanoides |
| Larix, Abies, Juniperus, Pseudotsuga, Taxus, Thuja, Tsuga | Picea abies |
| Fraxinus, Phellodendron | Juglans regia |
| Cercidiphyllum, Ostrya | Alnus glutinosa |
| Laburnum | Sorbus aucuparia |
| Pyrus, Amelanchier | Prunus padus |

Outer Scots pines use Pinus cembra and Lombardy poplars use Populus tremula. The central Swiss stone pine uses Pinus cembra.

## Run it locally

With Node.js 24, build and serve the site:

```sh
npm ci
npm test
npm run build
npm start
```

Open http://127.0.0.1:4176/ or http://127.0.0.1:4176/esplanadi/. The player fetches recordings over HTTP using relative URLs. The built site is in `dist/`.

## What is in this repository

| Path | What it is |
|---|---|
| `index.html`, `walk.css`, `mark.png` | page, interface and icon |
| `src/` | readable ES modules for the decoder, Three.js r128 renderer, walking, interface and sound |
| `shaders/` | GLSL generated from the Puu Godot forest shaders |
| `data/` | the seven PUF4 recordings, terrain, ground cover, bark, sounds, world layout, species colours and camera views |
| `esplanadi/` | Helsinki player, city assets, recordings, placements and weather |
| `build.js`, `serve.js` | site bundler and local HTTP server |
| `NOTICES.txt` | third-party licences |

## Licence

The player, page and recordings in this repository are released under the [MIT licence](LICENSE). Three.js and the parts derived from Godot are under their own MIT licences, reproduced in [NOTICES.txt](NOTICES.txt).

The Helsinki data are under CC BY 4.0 as credited above.

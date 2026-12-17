# Puu Forest Walk

**[Open the walk](https://akkauppi.github.io/puu-forest-walk/)** · needs a browser with WebGL 2

![A birch trunk and mixed boreal forest by a lake, rendered in the browser](docs/walk.png)

A demo exploring how to **encode and render simulated tree growth** in a browser. You walk a 141 m trail through a boreal forest of 548 trees and can scrub through their lives, from planting to maturity, forwards and backwards.

The trees are not modelled by hand or generated from a shape grammar. They come from Puu, a tree growth simulation in which form emerges from light competition, carbon allocation and shedding. Each species was grown once, and its whole history was recorded. This repository holds the browser player and those recordings, not the simulator.

## What it explores

- **Growth as data.** Each recording stores 61 growth states ("flushes") of one tree: every branch ring, foliage spray and shoot over time, including the ones that are later shed. Seven species: Scots pine, Norway spruce, silver birch, downy birch, aspen, black alder and rowan.
- **Growth on the GPU.** The player never rebuilds geometry on the CPU while you watch. Ring and shoot tracks are packed into half-float textures, and the vertex shaders place every vertex for the current, possibly fractional, moment. Playback is smooth and reversible.
- **A forest from a few specimens.** The 548 placed trees reuse the seven recordings with instancing, three levels of detail and per-shoot culling near the camera.
- **One look on two engines.** The scene and shaders were authored in Godot. A narrow translator converts those shaders for Three.js, and the browser frames match the native Godot frames to within 0.56 on a 0–255 scale, averaged over 11 views.

### Work in progress: smaller recordings

The recordings in this demo use the first format, PUF3: 11.5 MB for the seven trees. A successor, PUF4, is being built and measured against reference frames:

- each shoot is stored once instead of once per time batch;
- tracks become keyframes stored relative to the part they grow from, so nothing can detach whatever the chosen accuracy;
- branch tubes are built in the vertex shader from compact ring records instead of stored meshes.

So far that brings the same forest to 3.2 MB with no visible change. The demo will move to PUF4 once the frame-time cost of the shader-built branches is settled.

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

Address options: `?tour` starts a guided walk, `?quality=fast` helps on slower machines, and `?mute` starts silent.

## Run it locally

The site is static. Serve the folder over HTTP and open it:

```sh
python3 -m http.server 8000
# then open http://localhost:8000/
```

Opening `index.html` straight from disk does not work, because the player fetches `data/*.puu` with relative URLs.

## What is in this repository

| Path | What it is |
|---|---|
| `index.html`, `walk.css` | page and interface |
| `walk.js` | the bundled player: recording decoder, Three.js r128 renderer, translated shaders, walking, sound |
| `data/*.puu` | the seven tree recordings, plus terrain, ground cover, bark, sounds and the world layout |
| `NOTICES.txt` | third-party licences |

The growth simulator, its parameters and the baking tools are not included.

## Licence

The player, page and recordings in this repository are released under the [MIT licence](LICENSE). Three.js and the parts derived from Godot are under their own MIT licences, reproduced in [NOTICES.txt](NOTICES.txt).

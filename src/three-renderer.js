// Forest Walk renders the shadow map, scene and final grade through Three.js.
import { AdditiveBlending, Color, DepthTexture, DoubleSide, GLSL3, LinearFilter,
  Mesh, NoBlending, RawShaderMaterial, Scene, UnsignedIntType, Vector3, WebGLRenderer,
  WebGLMultisampleRenderTarget, WebGLRenderTarget } from 'three/src/Three.js';
import * as resources from './three-assets.js';
import { labels } from './quality.js';
import { prepare, shootsFor } from './geometry.js';
import { View } from './view.js';

const summer = { twig_width: 0, season_tree: [0, 0, 0, 0], branch_snow: 0 };
const direction = new Vector3();
const diagnostic = new Color(219 / 255, 224 / 255, 201 / 255);
const bg = new Color(1, 0, 0.5);

function target(width, height, samples = 0) {
  const Target = samples ? WebGLMultisampleRenderTarget : WebGLRenderTarget;
  // r128 otherwise defaults to a 16-bit depth renderbuffer. Request 24-bit
  // precision for both single-sample and multisample forest passes.
  const result = new Target(width, height, {
    depthTexture: new DepthTexture(width, height, UnsignedIntType)
  });
  if (samples) result.samples = samples;
  return result;
}

function uniforms(table, values) {
  for (const key in values) {
    if (table[key]) table[key].value = values[key];
    else table[key] = { value: values[key] };
  }
  return table;
}

export class Renderer extends View {
  engine = 'three';
  scene = new Scene();
  frame = 0;
  common = {};

  constructor(gl, forest, programs, options) {
    super(gl, forest, options);
    const driver = this.driver = options?.driver ?? new WebGLRenderer({ canvas: gl.canvas, context: gl, alpha: false });
    // The visibility pass already emitted the reference order and transforms.
    driver.sortObjects = driver.autoClear = driver.info.autoReset = false;
    this.scene.autoUpdate = false;
    this.assets = prepare(gl, forest, resources);
    for (const { gpu } of forest.records) gpu.projection.capacity = gpu.full.data.length;
    this.screen = new resources.Mesh(gl, { position: new Float32Array(9) });
    this.shaders = {};
    const seasonal = forest.records.some(r => r.info.phenology);
    for (const [name, pair] of Object.entries(programs)) {
      const [vertexShader, fragmentShader] = pair.map(s => s.replace(/^#version 300 es\n/, ''));
      const post = name === 'shafts' || name === 'light';
      const pollen = name === 'pollen';
      const expanded = forest.records[0].path === 'mesh' && /^(bark|crown)/.test(name);
      this.shaders[name] = {
        defines: {
          ...(expanded && { EXPANDED: 1 }),
          // The extra crown varyings can change the last bit of interpolated
          // lighting even when the calendar is idle. Preserve forest frames.
          ...(!seasonal && { NO_SEASONS: 1 })
        },
        name, vertexShader, fragmentShader, glslVersion: GLSL3, side: DoubleSide,
        depthTest: !post, depthWrite: !post && !pollen, colorWrite: !name.endsWith('Depth'),
        transparent: pollen, blending: pollen ? AdditiveBlending : NoBlending
      };
    }
    this.check('upload');
  }

  resize(width, height, tier) {
    const { gl, driver } = this;
    const s = this.resolution(width, height, tier);
    driver.setRenderTarget(null);
    driver.setSize(width, height, false);
    this.downsampleOffset = labels[tier] === 'max'
      ? [Math.max(0, s.width / gl.drawingBufferWidth - 1) / 3, Math.max(0, s.height / gl.drawingBufferHeight - 1) / 3]
      : [0, 0];
    this.world?.dispose();
    this.rays?.dispose();
    this.world = target(s.width, s.height, this.msaa);
    this.rays = new WebGLRenderTarget(s.raysX, s.raysY, { depthBuffer: false });
    if (this.shadow?.width !== s.shadow) {
      this.shadow?.dispose();
      this.shadow = target(s.shadow, s.shadow);
      const depth = this.shadow.depthTexture;
      depth.magFilter = depth.minFilter = LinearFilter;
      driver.setRenderTarget(this.shadow);
      // r128 has no public depth comparison setting. Set it once on the
      // allocated depth texture, restoring Three's cached binding immediately.
      const prev = gl.getParameter(gl.TEXTURE_BINDING_2D);
      gl.bindTexture(gl.TEXTURE_2D, driver.properties.get(depth).__webglTexture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
      gl.bindTexture(gl.TEXTURE_2D, prev);
      gl.drawBuffers([gl.NONE]);
      gl.readBuffer(gl.NONE);
      driver.setRenderTarget(null);
    }
    this.check('resize');
  }

  pass(name, target, camera = this.camera) {
    this.passName = name;
    this.driver.setRenderTarget(target);
    this.scene.clear();
    uniforms(this.common, {
      PROJECTION_MATRIX: camera.projectionMatrix, VIEW_MATRIX: camera.matrixWorldInverse,
      INV_VIEW_MATRIX: camera.matrixWorld, CAMERA_POSITION_WORLD: this.camera.position,
      observer: this.observer, TIME: this.time, sun_direction: this.sun,
      LIGHT: this.isolated ? this.isolatedLight : this.sun, lightClip: this.lightClip,
      normalBias: this.normalBias, depthBias: 0.00056 * this.light.far,
      shadow_map: this.shadow.depthTexture, shadowTexel: 1 / this.shadow.width,
      shadowFar: this.isolated ? -1 : this.omit.has('shadows') ? 0 : this.shadowFar
    });
  }

  // A species can occur several times in one pass. Pool the high-water mark
  // of simultaneous draws instead of allocating materials on each frame.
  add(source, shader, values, data, count = 1, interval = 0) {
    if (!count) return;
    const key = this.passName + shader;
    let pool = source.batches.get(key);
    if (!pool) {
      pool = { slots: [] };
      source.batches.set(key, pool);
    }
    if (pool.frame !== this.frame) {
      pool.frame = this.frame;
      pool.next = 0;
    }
    const index = pool.next++;
    let object = pool.slots[index];
    if (!object) {
      const material = new RawShaderMaterial({ ...this.shaders[shader], uniforms: { ...this.common } });
      material.defaultAttributeValues.normal = [0, 1, 0];
      object = new Mesh(source.geometry(data?.length), material);
      object.frustumCulled = object.matrixAutoUpdate = false;
      // Godot uses clockwise front faces. The shaders supply their own
      // world matrices, so this only sets Three's rasterisation convention.
      object.matrixWorld.makeScale(-1, 1, 1);
      pool.slots.push(object);
    }
    source.update(object.geometry, data, count, interval);
    if (values) uniforms(object.material.uniforms, values);
    this.scene.add(object);
  }

  trees(depth, portrait) {
    const list = portrait ? [portrait.record] : this.forest.records;
    for (const id of ['bark', 'crown']) {
      const bark = id === 'bark';
      const shader = id + (depth ? 'Depth' : '');
      for (const record of list) {
        const { gpu, info, species } = record;
        const frame = Math.ceil(record.flush);
        for (let level = bark ? 0 : 1; level < 3; level++) {
          if ((depth || portrait) && level !== 1) continue;
          const item = gpu.levels[level];
          const batch = depth ? gpu.shadow : item.main;
          if (!portrait && !batch.count) continue;
          const source = bark ? item.wood : item.crown;
          const skipForks = bark && !record.season?.twig_width && source.ranges.length > info.metrics.length;
          const interval = skipForks ? frame + info.metrics.length : frame;
          this.add(source, shader, {
            flush: record.flush, ...(record.season ?? summer),
            poses: bark ? gpu.wood : item.poses, rings: gpu.rings, descriptors: item.cards,
            level: portrait || (depth && this.forest.world.fullShadows) ? -1 : level,
            height_limit: info.metrics.at(-1).height, transitions: record.bands,
            grain: this.assets.bark, bark: gpu.bark, birch: info.id.startsWith('betula-'),
            pine: info.id.startsWith('pinus-'), rough_bark: species.relief,
            twig: gpu.cluster, conifer: info.needle, tint: gpu.leaf, density: species.sprayScale[level - 1]
          }, portrait ? this.portraitTransform : batch.data, portrait ? 1 : batch.count, interval);
        }
      }
    }
  }

  sprigs(near) {
    const { stats, observer, reach } = this;
    const detail = !this.omit.has('detail');
    for (const projected of [true, false]) {
      if (!projected && !detail) break;
      for (const p of near) {
        const { record, transform } = p;
        const { gpu, info, species, chunk } = record;
        if (!projected) {
          shootsFor(p, observer, this.frustum.planes, record.flush, reach, this.cellOnly);
          if (!gpu.full.count && !gpu.reduced.count) continue;
        }
        const values = {
          flush: record.flush, ...(record.season ?? summer),
          level: 0, reach: detail ? 3.92 * reach : 0.001, needle_reach: 3.92 * 0.48 * reach,
          grain: this.assets.bark, poses: gpu.shoots, plant: [p.x, p.y, p.z, p.scale],
          spin: [transform[4], transform[5]], height_limit: info.metrics.at(-1).height,
          transitions: record.bands, tint: gpu.leaf, tips: gpu.tips, wood: gpu.twig, conifer: info.needle,
          silhouette: gpu.silhouette, teeth: species.teeth, flutter: species.flutter
        };
        if (projected) this.add(gpu.projection, 'projection', values, chunk.data, chunk.data.length / 16);
        else {
          this.add(gpu.fine, 'sprigs', values, gpu.full.data, gpu.full.count);
          this.add(gpu.light, 'sprigs', values, gpu.reduced.data, gpu.reduced.count);
          stats.shoots += gpu.full.count + gpu.reduced.count;
        }
      }
    }
  }

  understory(depth) {
    if (this.omit.has('plants')) return;
    for (let i = depth ? 6 : 0; i < 7; i++) {
      const { mesh, main, shadow } = this.assets.templates[i];
      const batch = depth ? shadow : main;
      if (!batch.count) continue;
      this.add(mesh, depth ? 'graniteDepth' : i < 5 ? 'herbs' : 'granite', {
        grain: this.assets.grain, pebble: i === 5, reach: this.forest.world.ranges[i] * (i === 6 ? 1 : this.reach)
      }, batch.data, batch.count);
    }
  }

  compose(controls) {
    const { camera, world, rays, driver } = this;
    const source = { TEXTURE: world.texture, TEXTURE_PIXEL_SIZE: [1 / world.width, 1 / world.height] };
    this.pass('rays', rays);
    if (this.omit.has('shafts') || this.isolated || this.sun.dot(camera.getWorldDirection(direction)) <= 0.25) {
      driver.setClearColor(0, 0);
      driver.clear(true, false, false);
    } else {
      direction.copy(camera.position).add(this.sun).project(camera);
      this.add(this.screen, 'shafts', { ...source, sun: [0.5 * (1 + direction.x), 0.5 * (1 + direction.y)] });
      driver.render(this.scene, camera);
    }
    this.pass('grade', null);
    this.add(this.screen, 'light', {
      ...source, shafts: rays.texture, controls, smooth_edges: this.tier !== 0, downsample_offset: this.downsampleOffset
    });
    driver.render(this.scene, camera);
  }

  render(camera, age, time, reach, { controls = true, observer = camera.position, only } = {}) {
    const { assets, driver, sun } = this;
    const near = this.begin(camera, age, time, reach, observer, only);
    this.frame++;
    driver.info.reset();
    const counts = driver.info.render;
    if (!only && !this.omit.has('shadows')) {
      this.pass('depth', this.shadow, this.light);
      driver.clear(false, true, false);
      this.trees(true);
      this.understory(true);
      driver.render(this.scene, this.light);
    }
    this.stats.shadowCalls = counts.calls;
    this.stats.shadowTriangles = counts.triangles;
    this.pass('world', this.world);
    driver.setClearColor(only ? diagnostic : bg, 1);
    driver.clear(true, true, false);
    this.trees(false);
    this.sprigs(near);
    if (!only && this.forest.background) this.forest.background(this);
    else if (!only) {
      this.understory(false);
      this.add(assets.ground, 'ground', {
        flush: this.age, grain: assets.grain, moss_floor: assets.floor, contacts: assets.contacts, sun_slope: [sun.x / sun.y, sun.z / sun.y]
      });
      this.add(assets.lake, 'lake');
      this.add(this.screen, 'sky');
      this.add(assets.pollen, 'pollen', null, assets.motes, assets.motes.length / 6);
    }
    driver.render(this.scene, camera);
    this.compose(controls);
    this.stats.calls = counts.calls;
    this.stats.triangles = counts.triangles;
    return this.stats;
  }

  drawPortrait(tree, width, height) {
    const driver = this.driver;
    this.portraitTarget ||= target(width, height);
    this.pass('inspect', this.portraitTarget);
    // A cached portrait should be identical when revisiting a growth step.
    this.common.TIME.value = 0;
    driver.setClearColor(0, 0);
    driver.clear(true, true, false);
    this.trees(false, tree);
    driver.render(this.scene, this.portrait);
    driver.readRenderTargetPixels(this.portraitTarget, 0, 0, width, height, this.bytes);
    driver.setRenderTarget(null);
  }
}

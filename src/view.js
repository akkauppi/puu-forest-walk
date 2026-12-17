// Camera fitting, visible instances, recorded growth and the inspection view.
import { Frustum, Matrix4, OrthographicCamera, Vector3 } from './three.js';
import { gather } from './geometry.js';
import { targets } from './quality.js';

const point = new Vector3();
const clip = new Matrix4();
const portraitLight = new Vector3(-0.45, 0.67, 0.59).normalize();
// Rotation (-0.74, 0.65, 0) in the reference foliage transition test.
const testLight = new Vector3(Math.sin(0.65) * Math.cos(0.74), Math.sin(0.74), Math.cos(0.65) * Math.cos(0.74));

export class View {
  light = new OrthographicCamera();
  portrait = new OrthographicCamera();
  lightClip = new Matrix4();
  frustum = new Frustum();
  shadowFrustum = new Frustum();

  constructor(gl, forest, { omit = new Set(), cellOnly = false } = {}) {
    this.gl = gl;
    this.forest = forest;
    this.omit = omit;
    this.cellOnly = cellOnly;
    this.sun = new Vector3(...forest.world.sun).normalize();
    this.limit = Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE), gl.getParameter(gl.MAX_RENDERBUFFER_SIZE));
    const supported = format => gl.getInternalformatParameter(gl.RENDERBUFFER, format, gl.SAMPLES);
    const depth = supported(gl.DEPTH_COMPONENT24);
    this.samples = [...supported(gl.RGBA8)].filter(n => depth.includes(n));
    const debug = gl.getExtension('WEBGL_debug_renderer_info');
    this.adapter = debug ? gl.getParameter(debug.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
  }

  check(step) {
    const error = this.gl.getError();
    if (error) throw Error(`WebGL ${step} error 0x${error.toString(16)}`);
  }

  resolution(width, height, tier) {
    const size = targets(width, height, tier, this.limit);
    this.tier = tier;
    this.msaa = Math.max(0, ...this.samples.filter(n => n <= size.samples));
    const ratio = tier ? 4 : 6;
    size.raysX = Math.max(1, Math.floor(size.width / ratio));
    size.raysY = Math.max(1, Math.floor(size.height / ratio));
    return size;
  }

  // Fit a stable orthographic shadow projection to the view frustum up to
  // the preset's maximum shadow distance. Quantise its centre to whole texels.
  sunlight(camera, reach) {
    const { light, sun, shadow } = this;
    this.shadowFar = 31 * reach;
    const h = Math.tan(camera.fov * Math.PI / 360);
    const slope2 = h * h * (1 + camera.aspect ** 2);
    const center = (this.shadowFar + camera.near) / 2;
    const r = Math.hypot(this.shadowFar * Math.sqrt(slope2), this.shadowFar - center) * shadow.width / (shadow.width - 2);
    const texel = 2 * r / shadow.width;
    this.normalBias = 0.65 * texel;
    light.left = light.bottom = -r;
    light.right = light.top = r;
    light.near = 0;
    light.far = 2 * r + 20;
    light.updateProjectionMatrix();
    camera.getWorldDirection(point).multiplyScalar(center).add(camera.position);
    light.position.copy(sun).multiplyScalar(r + 20);
    light.lookAt(0, 0, 0);
    light.updateMatrixWorld();
    point.applyMatrix4(light.matrixWorldInverse);
    const step = 2 * texel;
    point.x = Math.round(point.x / step) * step;
    point.y = Math.round(point.y / step) * step;
    point.applyMatrix4(light.matrixWorld);
    light.position.add(point);
    light.updateMatrixWorld();
    this.lightClip.multiplyMatrices(light.projectionMatrix, light.matrixWorldInverse);
    this.shadowFrustum.setFromProjectionMatrix(this.lightClip);
  }

  begin(camera, age, time, reach, observer, only) {
    this.stats = { calls: 0, triangles: 0, shoots: 0 };
    this.age = age;
    this.time = time;
    this.camera = camera;
    this.observer = observer;
    this.reach = reach;
    this.isolated = !!only;
    this.isolatedLight = testLight;
    camera.updateMatrixWorld();
    this.frustum.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    this.sunlight(camera, reach);
    return gather(this.forest, this.assets, this.frustum.planes, this.shadowFrustum.planes,
      observer, age, reach, this.omit, only);
  }

  // Draw only the selected specimen, at a fixed metre scale throughout growth.
  inspect(tree, canvas) {
    if (tree === this.lastTree && this.lastAge === this.age) return;
    const { portrait, age } = this;
    this.lastTree = tree;
    this.lastAge = age;
    const { width, height } = canvas;
    const span = (tree.record.info.metrics.at(-1).height + 2) * tree.scale * 1.11;
    portrait.right = span * width / height / 2;
    portrait.left = -portrait.right;
    portrait.top = span / 2;
    portrait.bottom = -portrait.top;
    portrait.position.set(0, span * 0.43, 16);
    portrait.updateProjectionMatrix();
    portrait.updateMatrixWorld();
    this.camera = portrait;
    this.observer = portrait.position;
    this.isolated = true;
    this.isolatedLight = portraitLight;
    this.portraitTransform = Float32Array.of(0, 0, 0, tree.scale, tree.transform[4], tree.transform[5]);
    if (!this.pixels) {
      this.pixels = new ImageData(width, height);
      this.bytes = new Uint8Array(this.pixels.data.buffer);
    }
    this.drawPortrait(tree, width, height);
    canvas.getContext('2d').putImageData(this.pixels, 0, 0);
    canvas.parentElement.style.setProperty('--metres', (500 / span) + '%');
  }
}

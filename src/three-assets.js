// GPU resources for the stock r128 renderer. Immutable vertex streams are
// shared by every draw of a mesh. Instance buffers have to survive until
// renderer.render(), so each simultaneous batch has its own writable stream.
import { BufferAttribute, BufferGeometry, DataTexture, FloatType, HalfFloatType,
  InstancedBufferGeometry, InstancedInterleavedBuffer, InterleavedBufferAttribute,
  LinearFilter, LinearMipmapLinearFilter, RepeatWrapping, RGBAFormat, RGFormat,
  StreamDrawUsage } from 'three/src/Three.js';

export function texture(gl, data, size, { mip = false, chain = false, repeat = false, rg = false, anisotropy } = {}) {
  const result = new DataTexture(data, size, size, rg ? RGFormat : RGBAFormat);
  // r128 only infers sized formats for red, RGB and RGBA data.
  if (rg) result.internalFormat = 'RG8';
  if (chain) {
    let offset = 0;
    for (let n = size; n; n >>= 1) {
      const end = offset + n * n * 4;
      result.mipmaps.push({ width: n, height: n, data: data.subarray(offset, end) });
      offset = end;
    }
  }
  result.generateMipmaps = mip;
  result.minFilter = mip || chain ? LinearMipmapLinearFilter : LinearFilter;
  result.magFilter = LinearFilter;
  if (repeat) result.wrapS = result.wrapT = RepeatWrapping;
  if (anisotropy) result.anisotropy = Math.min(4, gl.getParameter(anisotropy.MAX_TEXTURE_MAX_ANISOTROPY_EXT));
  result.needsUpdate = true;
  return result;
}

export function poseTexture(gl, data, frames = 61) {
  const width = 4 * frames;
  const height = Math.ceil(data.length / (4 * width));
  const size = width * height * 4;
  if (size !== data.length) {
    const padded = new Uint16Array(size);
    padded.set(data);
    data = padded;
  }
  const result = new DataTexture(data, width, height, RGBAFormat, HalfFloatType);
  result.magFilter = result.minFilter = LinearFilter;
  result.needsUpdate = true;
  return result;
}

export class Mesh {
  attributes = {};
  ranges = [];
  batches = new Map();

  constructor(gl, raw, stride = 0) {
    this.stride = stride;
    for (const [name, width] of [['position', 3], ['normal', 3], ['uv', 2], ['UV2', 2], ['COLOR', 4]]) {
      const values = raw[name.toLowerCase()];
      if (values?.length) this.attributes[name] = new BufferAttribute(values, width, values instanceof Uint8Array);
    }
    if (raw.index) {
      this.index = new BufferAttribute(raw.index, 1);
      this.ranges = raw.ranges;
    } else if (raw.indices?.[0]?.length) {
      const indices = new Uint16Array(raw.indices.reduce((sum, item) => sum + item.length, 0));
      let offset = 0;
      for (const interval of raw.indices) {
        this.ranges.push([offset, interval.length]);
        indices.set(interval, offset);
        offset += interval.length;
      }
      this.index = new BufferAttribute(indices, 1);
    }
  }

  geometry(capacity) {
    const result = this.stride ? new InstancedBufferGeometry() : new BufferGeometry();
    for (const [name, attribute] of Object.entries(this.attributes)) result.setAttribute(name, attribute);
    if (this.index) result.setIndex(this.index);
    if (!this.stride) return result;
    const array = new Float32Array(this.capacity || capacity);
    const data = new InstancedInterleavedBuffer(array, this.stride).setUsage(StreamDrawUsage);
    const instance = (name, width, offset) =>
      result.setAttribute(name, new InterleavedBufferAttribute(data, width, offset));
    if (this.stride === 16) {
      instance('row0', 4, 0);
      instance('row1', 4, 4);
      instance('row2', 4, 8);
      instance('INSTANCE_CUSTOM', 4, 12);
    } else {
      instance('place', 4, 0);
      instance('yaw', 2, 4);
    }
    return result;
  }

  update(geometry, instances, count, interval) {
    if (this.index) geometry.setDrawRange(...this.ranges[interval]);
    if (this.stride) {
      const stream = (geometry.attributes.place || geometry.attributes.row0).data;
      const used = count * this.stride;
      if (used > stream.array.length) throw Error('Instance stream too small');
      stream.array.set(instances.subarray(0, used));
      stream.updateRange.count = used;
      stream.needsUpdate = true;
      geometry.instanceCount = count;
    }
  }
}

// Immutable RGBA32F table addressed with texelFetch in the vertex stage.
export function table(values) {
  const height = Math.max(1, Math.ceil(values.length / 1024));
  const data = new Float32Array(1024 * height);
  data.set(values);
  const texture = new DataTexture(data, 256, height, RGBAFormat, FloatType);
  texture.needsUpdate = true;
  return texture;
}

export class Template extends Mesh {
  geometry() {
    const result = new InstancedBufferGeometry();
    for (const [name, attribute] of Object.entries(this.attributes)) result.setAttribute(name, attribute);
    result.setIndex(this.index);
    // r128 normally infers this limit from divisor attributes. These
    // instances use gl_InstanceID exclusively, with no streamed attributes.
    result._maxInstanceCount = Infinity;
    return result;
  }

  update(geometry, data, count) {
    geometry.instanceCount = count;
  }
}

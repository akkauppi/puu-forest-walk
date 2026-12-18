import { readTree } from './recordings.js';

// Transfer each backing store once. Some image/mesh views share the
// inflated recording, and deciduous trees reuse the fine shoot mesh.
function buffers(value, result = new Set()) {
  if (ArrayBuffer.isView(value)) result.add(value.buffer);
  else if (value && typeof value === 'object') {
    for (const child of Object.values(value)) buffers(child, result);
  }
  return result;
}

self.onmessage = async ({ data: { bytes, species, path, seasonal } }) => {
  try {
    const tree = await readTree(bytes, species, path, seasonal);
    self.postMessage({ id: species.id, tree }, [...buffers(tree)]);
  } catch (error) {
    self.postMessage({ id: species.id, error: error.message });
  }
};

import { Box3, BufferGeometry, LinearEncoding, Mesh, Sphere, Vector3 } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { KTX2Loader } from 'three/examples/jsm/loaders/KTX2Loader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

export function distance([left, top, right, bottom], { x, z }) {
  return Math.hypot(Math.max(left - x, 0, x - right), Math.max(top - z, 0, z - bottom));
}

function dispose(root) {
  root.parent.remove(root);
  root.traverse(node => {
    if (!node.isMesh) return;
    node.geometry.dispose();
    node.material.map.dispose();
    node.material.dispose();
  });
}

export async function loadCity(renderer, scene, camera, update, near = 'near', sets = near ? ['coarse', near, 'ring'] : ['ring']) {
  const basis = new KTX2Loader().setTranscoderPath('basis/').detectSupport(renderer);
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).setKTX2Loader(basis);
  const coarse = new Map();
  try {
    for (const set of sets) {
      const response = await fetch(set + '/index.json');
      if (!response.ok) throw Error('Missing ' + set + ' manifest');
      const queue = await response.json();
      const worker = async () => {
        while (queue.length) {
          queue.sort((a, b) => distance(a.bounds, camera.position) - distance(b.bounds, camera.position));
          const { id } = queue.shift();
          const { scene: cell } = await loader.loadAsync(set + '/' + id + '.glb');
          cell.traverse(node => {
            if (!node.isMesh) return;
            if (!node.material.isMeshBasicMaterial || !node.material.map) throw Error('Invalid city material ' + id);
            // The unlit pass copies the baked sRGB values directly to the canvas.
            node.material.map.encoding = LinearEncoding;
            node.frustumCulled = true;
          });
          if (set === 'coarse') coarse.set(id, cell);
          if (set === near && coarse.has(id)) {
            dispose(coarse.get(id));
            coarse.delete(id);
          }
          scene.add(cell);
          update(set, false, cell);
        }
      };
      await Promise.all(Array.from({ length: 4 }, worker));
      update(set, true);
    }
  } finally {
    basis.dispose();
  }
}

// A 250 m cell can extend behind the eye and across several streets.
// Share its vertex data and atlas, but let Three reject smaller blocks.
// Classify by centroid and expand each box to contain the entire triangle.
export function partition(cell) {
  const mesh = cell.children[0];
  const { attributes, index } = mesh.geometry;
  const p = attributes.position;
  const tiles = Array.from({ length: 16 }, () => ({ box: new Box3(), indices: [] }));
  const v = new Vector3();
  for (let i = 0; i < index.count; i += 3) {
    const a = index.array[i], b = index.array[i + 1], c = index.array[i + 2];
    const x = (p.getX(a) + p.getX(b) + p.getX(c)) / (3 * 16000);
    const z = (p.getZ(a) + p.getZ(b) + p.getZ(c)) / (3 * 16000);
    const tile = tiles[Math.min(3, x | 0) + 4 * Math.min(3, z | 0)];
    tile.indices.push(a, b, c);
    tile.box.expandByPoint(v.fromBufferAttribute(p, a));
    tile.box.expandByPoint(v.fromBufferAttribute(p, b));
    tile.box.expandByPoint(v.fromBufferAttribute(p, c));
  }
  cell.remove(mesh);
  mesh.geometry.dispose();
  for (const { box, indices } of tiles) {
    if (!indices.length) continue;
    const geometry = new BufferGeometry();
    geometry.setIndex(indices);
    geometry.attributes = attributes;
    geometry.boundingSphere = box.getBoundingSphere(new Sphere());
    const part = new Mesh(geometry, mesh.material);
    part.position.copy(mesh.position);
    part.scale.copy(mesh.scale);
    cell.add(part);
  }
}

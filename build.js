import { build } from 'esbuild';
import { copyFileSync, cpSync, mkdirSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = new URL('./', import.meta.url);
const file = name => fileURLToPath(new URL(name, root));
const read = name => readFileSync(file(name), 'utf8');
const palette = JSON.parse(read('data/species.json'));
function readShaders(dir) {
  const shaders = {};
  for (const filename of readdirSync(file(dir)).sort()) {
    if (!filename.endsWith('.vert.glsl')) continue;
    const name = filename.slice(0, -'.vert.glsl'.length);
    shaders[name] = [read(dir + '/' + filename), read(`${dir}/${name}.frag.glsl`)];
  }

  return shaders;
}
const shaders = readShaders('shaders');
const options = { absWorkingDir: file('.'), bundle: true, minify: true, target: 'es2022', mangleProps: /^mask$/ };
// Inline the decoder worker so the player only needs one script.
const worker = await build({ ...options, entryPoints: ['src/tree-worker.js'], write: false });
rmSync(file('dist'), { recursive: true, force: true });
await build({
  ...options, entryPoints: ['src/main.js'], outfile: 'dist/walk.js',
  define: {
    TREE_WORKER: JSON.stringify(worker.outputFiles[0].text),
    SHADERS: JSON.stringify(shaders),
    PALETTE: JSON.stringify(palette)
  }
});

mkdirSync(file('dist/data'), { recursive: true });
for (const name of ['surface', 'floor', 'bark', 'sounds', 'world', ...Object.keys(palette)]) {
  copyFileSync(file(`data/${name}.puu`), file(`dist/data/${name}.puu`));
}
for (const name of ['index.html', 'mark.png', 'NOTICES.txt']) {
  copyFileSync(file(name), file(`dist/${name}`));
}
console.log('Built Forest Walk in dist/');

const urban = 'dist/esplanadi';
mkdirSync(file(urban), { recursive: true });
for (const name of ['coarse', 'near', 'ring', 'original', 'basis', 'data', 'index.html', 'mark.png', 'NOTICES.txt']) {
  cpSync(file('esplanadi/' + name), file(urban + '/' + name), { recursive: true });
}
await build({ ...options, entryPoints: ['src/tree-worker.js'], outfile: urban + '/decode.js' });
await build({ ...options, entryPoints: ['esplanadi/player.js'], outfile: urban + '/player.js',
  define: { SHADERS: JSON.stringify(readShaders('esplanadi/shaders')) },
  plugins: [{ name: 'one-three', setup(b) {
    b.onResolve({ filter: /^three$/ }, () => ({ path: file('node_modules/three/src/Three.js') }));
  } }] });
console.log('Built Esplanadi in ' + urban);

import { build } from 'esbuild';
import { copyFileSync, mkdirSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = new URL('./', import.meta.url);
const file = name => fileURLToPath(new URL(name, root));
const read = name => readFileSync(file(name), 'utf8');
const palette = JSON.parse(read('data/species.json'));
const shaders = {};
for (const filename of readdirSync(file('shaders')).sort()) {
  if (!filename.endsWith('.vert.glsl')) continue;
  const name = filename.slice(0, -'.vert.glsl'.length);
  shaders[name] = [read('shaders/' + filename), read(`shaders/${name}.frag.glsl`)];
}

const options = { absWorkingDir: file('.'), bundle: true, minify: true, target: 'es2022' };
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

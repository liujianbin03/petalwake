import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

if (!process.argv[2]) throw new Error('Usage: node tools/bundle-takram.mjs <dependency-directory>');
const resolveDir = resolve(process.argv[2]);
const { build } = createRequire(resolve(resolveDir, 'package.json'))('esbuild');

await build({
  stdin: {
    resolveDir, sourcefile: 'takram-entry.mjs',
    contents: `export { CloudsEffect } from '@takram/three-clouds';
export { AtmosphereParameters, PrecomputedTexturesLoader } from '@takram/three-atmosphere';
export { STBNLoader } from '@takram/three-geospatial';`,
  },
  bundle: true, format: 'esm', platform: 'browser', minify: true, legalComments: 'eof',
  // Keep the renderer singleton from the game's import map, but bundle missing addons such as EXRLoader.
  plugins: [{ name: 'shared-three', setup(build) {
    build.onResolve({ filter: /^three$/ }, () => ({ path: 'three', external: true }));
  } }],
  outfile: fileURLToPath(new URL('../vendor/takram/clouds.mjs', import.meta.url)),
});

// Preserved licence blocks may contain blank lines padded with spaces; keep generated output clean.
const outfile = fileURLToPath(new URL('../vendor/takram/clouds.mjs', import.meta.url));
writeFileSync(outfile, readFileSync(outfile, 'utf8').replace(/[ \t]+$/gm, ''));

import { build } from 'esbuild';

// IIFE build
await build({
  entryPoints: ['src/index.ts'],
  bundle: true,
  minify: true,
  format: 'iife',
  globalName: 'ImportKit',
  outfile: 'dist/importkit.js',
});

// ESM build
await build({
  entryPoints: ['src/index.ts'],
  bundle: true,
  minify: true,
  format: 'esm',
  outfile: 'dist/importkit.esm.js',
});

console.log('SDK built successfully');

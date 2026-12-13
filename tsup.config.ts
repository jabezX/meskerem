import { defineConfig } from 'tsup';

export default defineConfig({
  entry: { index: 'src/index.ts', picker: 'src/picker/index.ts' },
  format: ['esm'],
  dts: true,
  minify: true,
  splitting: true,
  target: 'es2022',
  clean: true,
});

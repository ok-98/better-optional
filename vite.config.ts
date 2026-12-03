import { resolve } from 'path';
import { defineConfig } from 'vite';
import dts from 'vite-plugin-dts';

const name = 'better-optional';

export default defineConfig({
  plugins: [
    dts({
      include: ['lib'],
      exclude: ['**/*.test.ts'],
      // Inline only-types into the .d.ts so consumers need no extra package.
      rollupTypes: true,
      bundledPackages: ['only-types'],
    }),
  ],
  build: {
    lib: {
      entry: [resolve(__dirname, 'lib/better-optional.ts')],
      name,
      fileName: (format) =>
        format === 'es' ? `${name}.js` : `${name}.${format}.cjs`,
    },
    rollupOptions: {
      output: {
        exports: 'named',
        name: 'Optional',
      },
    },
  },
});

import { existsSync } from 'node:fs';
import { fileURLToPath, URL } from 'node:url';
import react from '@vitejs/plugin-react';
import { visualizer } from 'rollup-plugin-visualizer';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';

/** Performance study: in mode `initial` or `memo`, `File.<mode>.tsx` replaces `File.tsx`. */
const VARIANTS = ['initial', 'memo'];
function variantFiles(mode: string): Plugin {
  return {
    name: 'variant-files',
    enforce: 'pre',
    async resolveId(source, importer) {
      const resolved = await this.resolve(source, importer, { skipSelf: true });
      if (!resolved?.id.includes('/src/')) return null;
      const variant = resolved.id.replace(/\.(tsx?)$/, `.${mode}.$1`);
      return variant !== resolved.id && existsSync(variant) ? variant : null;
    },
  };
}

export default defineConfig(({ mode }) => {
  /** PROFILE=1 keeps component names and render timings, for React DevTools and scripts/measure.mjs. */
  const profiling = process.env.PROFILE === '1';
  const outDir = `dist${VARIANTS.includes(mode) ? `-${mode}` : ''}${profiling ? '-profile' : ''}`;
  return {
    plugins: [
      react(),
      VARIANTS.includes(mode) && variantFiles(mode),
      process.env.ANALYZE === '1' && visualizer({ filename: `${outDir}/stats.html`, gzipSize: true }),
    ],
    resolve: {
      alias: [
        { find: '@', replacement: fileURLToPath(new URL('./src', import.meta.url)) },
        ...(profiling ? [{ find: /^react-dom\/client$/, replacement: 'react-dom/profiling' }] : []),
      ],
    },
    build: { outDir, chunkSizeWarningLimit: 1000, minify: !profiling },
    test: { environment: 'node', include: ['src/**/*.test.ts'] },
  };
});

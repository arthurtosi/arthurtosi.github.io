import { defineConfig } from 'vite';
import { resolve } from 'node:path';
export default defineConfig({ root: 'cloud', base: '/', build: { outDir: resolve('dist'), emptyOutDir: true } });

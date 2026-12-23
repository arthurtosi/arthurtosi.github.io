import { defineConfig } from 'vite';
import { resolve } from 'node:path';
export default defineConfig({ root: 'cloud', base: '/blog-pessoal/', build: { outDir: resolve('dist'), emptyOutDir: true } });

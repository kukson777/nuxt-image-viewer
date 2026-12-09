// Builds the entry point for Vue apps without Nuxt (src/runtime/vue.ts) into plain
// JavaScript in dist/vue: the components compiled, so the app needs no Vue plugin for
// files in node_modules, and SSR in Node loads it as is. Called by build.config.ts after
// nuxt-module-build, which cleans dist and emits the types (dist/runtime/vue.d.ts) and
// the styles
import { build } from 'vite'
import vue from '@vitejs/plugin-vue'

export async function buildVue(root) {
  await build({
    root,
    configFile: false,
    logLevel: 'warn',
    plugins: [vue()],
    build: {
      outDir: 'dist/vue',
      emptyOutDir: true,
      minify: false,
      sourcemap: true,
      target: 'es2022',
      lib: {
        entry: { index: 'src/runtime/vue.ts' },
        formats: ['es'],
      },
      rolldownOptions: {
        external: ['vue', 'defu'],
        output: {
          entryFileNames: '[name].mjs',
          chunkFileNames: '[name].mjs',
        },
      },
    },
  })
}

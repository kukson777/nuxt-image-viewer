import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { stripVTControlCharacters } from 'node:util'
import { defineBuildConfig } from 'unbuild'
import { buildVue } from './scripts/build-vue.mjs'

// Extends the build of nuxt-module-build: after the module, the entry point for Vue
// without Nuxt (nuxt-image-viewer/vue) is built with Vite into dist/vue
export default defineBuildConfig({
  hooks: {
    async 'build:done'(ctx) {
      if (ctx.options.stub)
        return
      await buildVue(ctx.options.rootDir)
      // package.json was checked before this hook, while dist/vue didn't exist yet
      for (const warning of ctx.warnings) {
        const files = stripVTControlCharacters(warning).match(/^Potential missing package\.json files: (.+)$/)?.[1]?.split(', ')
        if (files?.every(file => existsSync(resolve(ctx.options.rootDir, file))))
          ctx.warnings.delete(warning)
      }
    },
  },
})

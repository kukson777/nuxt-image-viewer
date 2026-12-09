import { defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'

// The Vue entry point is tested from its sources: the components need the Vue plugin.
// The Nuxt fixture builds with Nuxt itself and doesn't go through this config
export default defineConfig({
  plugins: [vue()],
})

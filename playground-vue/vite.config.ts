import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// A Vue app without Nuxt, with the images of the Nuxt playground
export default defineConfig({
  plugins: [vue()],
  publicDir: '../playground/public',
})

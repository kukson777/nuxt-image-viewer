// Nuxt glue of the viewer (viewer.ts): options from the runtime config, the API as
// $imageViewer. Client-only — useImageViewer() gives an inert API on the server
import type { ImageViewerApi } from './types'
import { createViewer } from './viewer'
import { defineNuxtPlugin, useRuntimeConfig } from '#imports'

// The type of a provide isn't inferred for this plugin by nuxt typecheck — declared
// explicitly. There is no plugin on the server, so it may be undefined
declare module '#app' {
  interface NuxtApp {
    $imageViewer: ImageViewerApi | undefined
  }
}

export default defineNuxtPlugin((nuxtApp) => {
  const api = createViewer(useRuntimeConfig().public.imageViewer, nuxtApp.vueApp._context)
  return { provide: { imageViewer: api } }
})

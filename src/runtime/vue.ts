// Entry point for Vue apps without Nuxt: `nuxt-image-viewer/vue`. The same viewer as the
// Nuxt module (viewer.ts) with Vue glue — a plugin for app.use(), the composable through
// inject(). No Nuxt imports here or in anything this file imports. On the server (SSR,
// prerender) the plugin provides an inert API and touches neither window nor document
import { hasInjectionContext, inject } from 'vue'
import type { InjectionKey, Plugin } from 'vue'
import { defu } from 'defu'
import { imageViewerDefaults } from './defaults'
import type { ImageViewerApi, ImageViewerConfig, ImageViewerLabels, ImageViewerUi } from './types'
import { createInertViewer, createViewer } from './viewer'

export type * from './types'
export { default as ZoomImage } from './components/ZoomImage.vue'
export { default as ImageViewerGroup } from './components/ImageViewerGroup.vue'
export { imageViewerDefaults } from './defaults'

/** Options of `createImageViewer()` — the ones of `imageViewer` in `nuxt.config`, all optional. */
export type ImageViewerOptions = Partial<Omit<ImageViewerConfig, 'ui' | 'labels'>> & {
  ui?: Partial<ImageViewerUi>
  labels?: Partial<ImageViewerLabels>
}

/** What the plugin provides: `inject(imageViewerKey)` is the same as `useImageViewer()`. */
export const imageViewerKey: InjectionKey<ImageViewerApi> = Symbol('image-viewer')

declare module 'vue' {
  interface ComponentCustomProperties {
    $imageViewer: ImageViewerApi
  }
}

const isBrowser = typeof window !== 'undefined' && typeof document !== 'undefined'

// The API of the app installed last in the browser — for useImageViewer() called outside
// a component, e.g. in a router guard
let current: ImageViewerApi | undefined

/**
 * The viewer as a Vue plugin.
 *
 * @example
 * import { createImageViewer } from 'nuxt-image-viewer/vue'
 * import 'nuxt-image-viewer/style.css'
 *
 * createApp(App).use(createImageViewer({ zIndex: 100 })).mount('#app')
 */
export function createImageViewer(options: ImageViewerOptions = {}): Plugin {
  return {
    install(app) {
      const config = defu(options, imageViewerDefaults) as ImageViewerConfig
      const api = isBrowser ? createViewer(config, app._context) : createInertViewer()
      if (isBrowser)
        current = api
      app.provide(imageViewerKey, api)
      app.config.globalProperties.$imageViewer = api
    },
  }
}

/**
 * Control the image viewer from code. Call it in `setup()`; elsewhere it gives the viewer
 * of the app installed last. Without the plugin, and on the server, nothing opens.
 *
 * @example
 * const viewer = useImageViewer()
 * viewer.open([{ src: '/a.jpg', width: 1600, height: 900, caption: 'A' }], 0, { loop: false })
 */
export function useImageViewer(): ImageViewerApi {
  return (hasInjectionContext() ? inject(imageViewerKey, undefined) : undefined) ?? current ?? createInertViewer()
}

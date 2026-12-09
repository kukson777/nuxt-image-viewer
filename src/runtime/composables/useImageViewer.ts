import type { ImageViewerApi } from '../types'
import { createInertViewer } from '../viewer'
import { useNuxtApp } from '#imports'

/**
 * Control the image viewer from code.
 *
 * @example
 * const viewer = useImageViewer()
 * viewer.open([{ src: '/a.jpg', width: 1600, height: 900, caption: 'A' }], 0, { loop: false })
 */
export function useImageViewer(): ImageViewerApi {
  // The plugin is client-only: on the server nothing opens
  return useNuxtApp().$imageViewer ?? createInertViewer()
}

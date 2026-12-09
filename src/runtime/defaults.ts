import type { ImageViewerConfig } from './types'

// Defaults of the options shared by the Nuxt module (nuxt.config) and the Vue plugin
// (createImageViewer)
export const imageViewerDefaults: ImageViewerConfig = {
  zIndex: 1000,
  bgOpacity: 0.8,
  loop: true,
  spacing: 0.1,
  maxZoom: 4,
  closeOnVerticalDrag: true,
  closeOnBackdropClick: true,
  idleDelay: 4000,
  idleHidesCaption: true,
  ui: {
    counter: true,
    zoom: true,
    fullscreen: true,
    close: true,
    arrows: true,
    caption: true,
  },
  labels: {
    dialog: 'Image viewer',
    close: 'Close',
    zoomIn: 'Zoom in',
    zoomOut: 'Zoom out',
    fullscreen: 'Fullscreen',
    exitFullscreen: 'Exit fullscreen',
    prev: 'Previous',
    next: 'Next',
  },
  openClass: 'image-viewer-open',
  hide: [],
  autoOpen: true,
}

import { createSSRApp } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { createImageViewer } from 'nuxt-image-viewer/vue'
import App from './App.vue'

// The same app rendered to HTML in Node, where there is no window or document
export function render() {
  const app = createSSRApp(App).use(createImageViewer({ zIndex: 100, hide: ['.chat-bubble'] }))
  return renderToString(app)
}

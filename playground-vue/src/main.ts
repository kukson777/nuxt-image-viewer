import { createApp, createSSRApp } from 'vue'
import { createImageViewer } from 'nuxt-image-viewer/vue'
import 'nuxt-image-viewer/style.css'
import App from './App.vue'

// The built page is prerendered (prerender.mjs) and the app hydrates it; in dev it
// renders here
const container = document.querySelector('#app')!
const create = container.firstElementChild ? createSSRApp : createApp

create(App)
  .use(createImageViewer({ zIndex: 100, hide: ['.chat-bubble'] }))
  .mount(container)

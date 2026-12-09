/// <reference types="vite/client" />
import { createApp, h } from 'vue'
import { createImageViewer, useImageViewer } from '../../../src/runtime/vue'
import '../../../src/runtime/image-viewer.css'
import App from './App.vue'

const app = createApp(App).use(createImageViewer({ labels: { close: 'Shut' } }))

// Outside a component the composable gives the viewer of the app
useImageViewer().configure({
  buttons: [{
    name: 'mark',
    text: 'Mark',
    onClick: ({ item, close }) => {
      document.body.dataset.marked = item.src
      close()
    },
  }],
  controls: { next: () => h('button', { 'type': 'button', 'data-own-arrow': '' }, h('svg')) },
})

app.mount('#app')

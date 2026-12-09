<script setup lang="ts">
import { ImageViewerGroup, ZoomImage, useImageViewer } from '../../../src/runtime/vue'

const viewer = useImageViewer()

function openFromCode() {
  void viewer.open([{ src: '/b.svg', width: 800, height: 600 }, { src: '/c.svg', width: 800, height: 600 }], 1)
}
</script>

<template>
  <div>
    <div data-image-viewer-group>
      <ZoomImage
        src="/a.svg"
        :width="800"
        :height="600"
        caption="First"
      />

      <ZoomImage
        src="/b.svg"
        :width="800"
        :height="600"
        caption="Second"
      />

      <ZoomImage
        src="/c.svg"
        :width="800"
        :height="600"
      />
    </div>

    <ImageViewerGroup
      as="section"
      data-test-group
      :options="{ buttons: [], ui: { counter: false } }"
    >
      <ZoomImage
        src="/a.svg"
        :width="800"
        :height="600"
      />

      <ZoomImage
        src="/b.svg"
        :width="800"
        :height="600"
      />
    </ImageViewerGroup>

    <button
      id="open"
      type="button"
      @click="openFromCode"
    >
      Open
    </button>

    <span id="state">{{ $imageViewer.isOpen.value }}:{{ viewer.index.value }}</span>
  </div>
</template>

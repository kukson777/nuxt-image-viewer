import { fileURLToPath } from 'node:url'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { createSSRApp, defineComponent, h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { build, createServer } from 'vite'
import type { ViteDevServer } from 'vite'
import vue from '@vitejs/plugin-vue'
import { chromium } from 'playwright-core'
import type { Browser } from 'playwright-core'
import { ImageViewerGroup, ZoomImage, createImageViewer, useImageViewer } from '../src/runtime/vue'

const root = fileURLToPath(new URL('./fixtures/vue', import.meta.url))

// The fixture is a Vite app without Nuxt, on the sources of the Vue entry point
const viteConfig = {
  root,
  configFile: false as const,
  logLevel: 'silent' as const,
  plugins: [vue()],
  publicDir: fileURLToPath(new URL('./fixtures/basic/public', import.meta.url)),
}

describe('nuxt-image-viewer/vue on the server', () => {
  it('renders without window and document', async () => {
    expect(typeof window).toBe('undefined')
    expect(typeof document).toBe('undefined')
    let api: ReturnType<typeof useImageViewer> | undefined
    const App = defineComponent(() => {
      api = useImageViewer()
      return () => h(ImageViewerGroup, { as: 'section' }, () => [
        h(ZoomImage, { src: '/a.svg', width: 800, height: 600, caption: 'First' }),
      ])
    })
    const html = await renderToString(createSSRApp(App).use(createImageViewer()))

    expect(html).toMatch(/^<section data-image-viewer-group>/)
    const img = html.match(/<img[^>]*>/)![0]
    expect(img).toContain('src="/a.svg"')
    expect(img).toMatch(/ data-image-viewer[ >]/)
    expect(img).toContain('data-image-viewer-src="/a.svg"')
    expect(img).toContain('data-image-viewer-width="800"')
    expect(img).toContain('data-image-viewer-height="600"')
    expect(img).toContain('data-image-viewer-caption="First"')
    expect(img).toContain('alt="First"')
    expect(img).toContain('tabindex="0"')

    // On the server nothing opens
    expect(api!.isOpen.value).toBe(false)
    await expect(api!.open({ src: '/a.svg' })).resolves.toBeUndefined()
  })

  it('builds into a Vite app without Nuxt', async () => {
    const output = await build({ ...viteConfig, build: { write: false } })
    const code = (Array.isArray(output) ? output : [output])
      .flatMap(result => 'output' in result ? result.output : [])
      .map(chunk => chunk.type === 'chunk' ? chunk.code : '')
      .join('\n')
    expect(code).toContain('data-image-viewer')
    expect(code).not.toMatch(/#imports|useNuxtApp|useRuntimeConfig|defineNuxtPlugin/)
  })
})

describe('nuxt-image-viewer/vue in the browser', () => {
  let server: ViteDevServer
  let browser: Browser
  let url: string

  beforeAll(async () => {
    server = await createServer({ ...viteConfig, server: { port: 0 } })
    await server.listen()
    url = server.resolvedUrls!.local[0]!
    // Locally the system Edge, on CI the Chromium installed by playwright-core
    browser = await chromium.launch({ channel: process.env.CI ? undefined : 'msedge' })
  })

  afterAll(async () => {
    await browser?.close()
    await server?.close()
  })

  async function createPage() {
    const page = await browser.newPage()
    await page.goto(url)
    await page.locator('img[data-image-viewer]').first().waitFor()
    return page
  }

  it('opens on click, scrolls with keys and closes on Escape', async () => {
    const page = await createPage()
    await page.click('img[data-image-viewer-src="/b.svg"]')
    const dialog = page.getByRole('dialog')
    await dialog.waitFor()
    expect(await page.locator('.image-viewer__counter').textContent()).toContain('2 / 3')
    expect(await page.locator('.image-viewer__caption-text').textContent()).toBe('Second')
    expect(await page.evaluate(() => document.documentElement.classList.contains('image-viewer-open'))).toBe(true)

    await page.keyboard.press('ArrowRight')
    expect(await page.locator('.image-viewer__counter').textContent()).toContain('3 / 3')
    await page.keyboard.press('ArrowRight')
    expect(await page.locator('.image-viewer__counter').textContent()).toContain('1 / 3')

    await page.keyboard.press('Escape')
    await dialog.waitFor({ state: 'detached' })
    expect(await page.evaluate(() => document.documentElement.classList.contains('image-viewer-open'))).toBe(false)
    await page.close()
  })

  it('opens from code with the options of the plugin and of configure()', async () => {
    const page = await createPage()
    await page.click('#open')
    await page.getByRole('dialog').waitFor()
    expect(await page.locator('#state').textContent()).toBe('true:1')
    // The own arrow from configure() takes the place of the built-in one
    expect(await page.locator('.image-viewer__arrow--next [data-own-arrow]').getAttribute('aria-label')).toBe('Next')

    // A custom button acts on the current image
    await page.getByRole('button', { name: 'Mark' }).click()
    await page.getByRole('dialog').waitFor({ state: 'detached' })
    expect(await page.evaluate(() => document.body.dataset.marked)).toBe('/c.svg')
    expect(await page.locator('#state').textContent()).toBe('false:1')

    // The close label from createImageViewer()
    await page.click('#open')
    await page.getByRole('button', { name: 'Shut' }).click()
    await page.getByRole('dialog').waitFor({ state: 'detached' })
    await page.close()
  })

  it('takes the options of an ImageViewerGroup', async () => {
    const page = await createPage()
    await page.locator('section[data-test-group] img').first().click()
    await page.getByRole('dialog').waitFor()
    expect(await page.getByRole('button', { name: 'Mark' }).count()).toBe(0)
    expect(await page.locator('.image-viewer__counter').count()).toBe(0)
    expect(await page.locator('.image-viewer__slide').count()).toBe(2)
    await page.close()
  })
})

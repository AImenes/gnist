import assert from 'node:assert/strict'
import { after, test } from 'node:test'
import { createServer } from 'vite'

const vite = await createServer({
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
})
after(() => vite.close())
const { render, ROUTES } = await vite.ssrLoadModule('/src/entry-server.tsx')

for (const lang of ['en', 'nb']) {
  test(`prerendered ${lang} routes have matching metadata and localized navigation`, () => {
    for (const route of ROUTES) {
      const path = `/${lang}${route === '/' ? '' : route}`
      const page = render(path)
      assert.equal(page.lang, lang, path)
      assert.ok(page.head.includes(`rel="canonical" href="https://gnist.tools${path}"`), path)
      assert.ok(page.html.includes(`href="/${lang}/circuits"`), path)
      assert.ok(page.html.includes(`href="/${lang}/signals"`), path)
    }
  })
}

test('the root prerenders the English home before browser language detection', () => {
  assert.equal(render('/').head, render('/en').head)
})

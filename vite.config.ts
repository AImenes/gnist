import { execFileSync } from 'node:child_process'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import pkg from './package.json' with { type: 'json' }

function git(...args: string[]) {
  try {
    return execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()
  } catch {
    return ''
  }
}

// Cloudflare can build from a shallow checkout without tags or a .git directory.
const commit = git('rev-parse', 'HEAD') || process.env.WORKERS_CI_COMMIT_SHA || process.env.CF_PAGES_COMMIT_SHA || ''
const tag = git('describe', '--tags', '--abbrev=0', '--match', 'v[0-9]*') || `v${pkg.version}`

export default defineConfig({
  plugins: [
    react(),
    {
      // Match Cloudflare's drop-trailing-slash routing for prerendered lessons.
      name: 'preview-prerendered-pages',
      configurePreviewServer(server) {
        server.middlewares.use((req, _res, next) => {
          req.url = req.url?.replace(/^(\/(?:en|nb)(?:\/[a-z-]+)*)(?=\?|$)/, '$1/index.html')
          next()
        })
      },
    },
  ],
  define: {
    __GIT_TAG__: JSON.stringify(tag),
    __GIT_COMMIT__: JSON.stringify(commit),
  },
  server: { port: 5173, open: false },
})

import react from '@vitejs/plugin-react'
import { createServer, type Plugin } from 'vite'
import { defineConfig } from 'vitest/config'

const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self'",
  "font-src 'self'",
  // data: covers the empty favicon and small images that Vite inlines.
  "img-src 'self' data:",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
].join('; ')

/**
 * Writes the Content-Security-Policy to the top of the head, before any script or stylesheet.
 * Build only: the hot reload of the dev server needs an inline script the policy would block.
 */
function contentSecurityPolicy(): Plugin {
  return {
    name: 'content-security-policy',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler: () => [
        {
          tag: 'meta',
          attrs: { 'http-equiv': 'Content-Security-Policy', content: CONTENT_SECURITY_POLICY },
          injectTo: 'head-prepend',
        },
      ],
    },
  }
}

/** Replaces the built index.html by one document per page, each with its content in the HTML. */
function prerenderPages(): Plugin {
  let root: string
  return {
    name: 'prerender-pages',
    apply: 'build',
    enforce: 'post',
    configResolved(config) {
      root = config.root
    },
    generateBundle: {
      order: 'post',
      async handler(_options, bundle) {
        const index = bundle['index.html']
        if (index?.type !== 'asset') throw new Error('The build has emitted no index.html')

        // A server without a port, solely to load TypeScript, JSX and the CSS imports in Node.js.
        const server = await createServer({
          root,
          configFile: false,
          mode: 'production',
          appType: 'custom',
          logLevel: 'error',
          server: { middlewareMode: true, ws: false, watch: null },
          optimizeDeps: { noDiscovery: true },
        })
        let files: { fileName: string; html: string }[]
        try {
          const { prerenderFiles } = await server.ssrLoadModule('/src/prerender.tsx')
          files = prerenderFiles(String(index.source))
        } finally {
          await server.close()
        }

        delete bundle['index.html']
        for (const { fileName, html } of files) {
          this.emitFile({ type: 'asset', fileName, source: html })
        }
      },
    },
  }
}

export default defineConfig({
  plugins: [react(), contentSecurityPolicy(), prerenderPages()],
  build: {
    // License notices of the bundled packages, shipped with the product.
    license: { fileName: 'licenses.md' },
    // The app is one chunk without preload links, so the polyfill would be dead code.
    modulePreload: { polyfill: false },
  },
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}'],
    setupFiles: ['./src/test/setup.ts'],
  },
})

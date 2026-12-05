import { defineConfig } from 'vite'
import { fileURLToPath, URL } from 'node:url'

// Dev/preview servers stay on localhost with Vite's Host-header check enabled.
// Do not set `host: true` or `allowedHosts: true` here: together they expose the
// dev server to everyone on the local network and to DNS-rebinding attacks from
// any page the browser happens to visit. If you need a tunnel for a demo, add
// the single hostname to `allowedHosts` as an array instead of enabling all.
export default defineConfig({
  plugins: [{
    name: 'v42-public-metadata',
    transformIndexHtml(html, context) {
      if (!context.filename.replace(/\\/g, '/').endsWith('/v42/index.html')) return html
      const siteUrl = process.env.VITE_SITE_URL
      if (!siteUrl) return html.replace('<!-- v42-public-metadata -->', '')
      const url = new URL('/v42/', siteUrl).href
      const image = new URL('/og-card.png', siteUrl).href
      const escape = (value: string) => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
      return html.replace('<!-- v42-public-metadata -->', [
        `<link rel="canonical" href="${escape(url)}" />`,
        `<meta property="og:url" content="${escape(url)}" />`,
        `<meta property="og:image" content="${escape(image)}" />`,
        `<meta name="twitter:image" content="${escape(image)}" />`,
      ].join('\n'))
    },
  }],
  server: { host: 'localhost' },
  preview: { host: 'localhost' },
  build: {
    rollupOptions: {
      input: {
        home: fileURLToPath(new URL('./index.html', import.meta.url)),
        v1: fileURLToPath(new URL('./v1/index.html', import.meta.url)),
        v2: fileURLToPath(new URL('./v2/index.html', import.meta.url)),
        v3: fileURLToPath(new URL('./v3/index.html', import.meta.url)),
        v4: fileURLToPath(new URL('./v4/index.html', import.meta.url)),
        v5: fileURLToPath(new URL('./v5/index.html', import.meta.url)),
        v6: fileURLToPath(new URL('./v6/index.html', import.meta.url)),
        v7: fileURLToPath(new URL('./v7/index.html', import.meta.url)),
        v8: fileURLToPath(new URL('./v8/index.html', import.meta.url)),
        v9: fileURLToPath(new URL('./v9/index.html', import.meta.url)),
        v10: fileURLToPath(new URL('./v10/index.html', import.meta.url)),
        v11: fileURLToPath(new URL('./v11/index.html', import.meta.url)),
        v12: fileURLToPath(new URL('./v12/index.html', import.meta.url)),
        v13: fileURLToPath(new URL('./v13/index.html', import.meta.url)),
        v14: fileURLToPath(new URL('./v14/index.html', import.meta.url)),
        v15: fileURLToPath(new URL('./v15/index.html', import.meta.url)),
        v16: fileURLToPath(new URL('./v16/index.html', import.meta.url)),
        v17: fileURLToPath(new URL('./v17/index.html', import.meta.url)),
        v18: fileURLToPath(new URL('./v18/index.html', import.meta.url)),
        v19: fileURLToPath(new URL('./v19/index.html', import.meta.url)),
        v20: fileURLToPath(new URL('./v20/index.html', import.meta.url)),
        v21: fileURLToPath(new URL('./v21/index.html', import.meta.url)),
        v22: fileURLToPath(new URL('./v22/index.html', import.meta.url)),
        v23: fileURLToPath(new URL('./v23/index.html', import.meta.url)),
        v24: fileURLToPath(new URL('./v24/index.html', import.meta.url)),
        v25: fileURLToPath(new URL('./v25/index.html', import.meta.url)),
        v26: fileURLToPath(new URL('./v26/index.html', import.meta.url)),
        v27: fileURLToPath(new URL('./v27/index.html', import.meta.url)),
        v28: fileURLToPath(new URL('./v28/index.html', import.meta.url)),
        v29: fileURLToPath(new URL('./v29/index.html', import.meta.url)),
        v30: fileURLToPath(new URL('./v30/index.html', import.meta.url)),
        v31: fileURLToPath(new URL('./v31/index.html', import.meta.url)),
        v32: fileURLToPath(new URL('./v32/index.html', import.meta.url)),
        v33: fileURLToPath(new URL('./v33/index.html', import.meta.url)),
        'v34-a': fileURLToPath(new URL('./v34-a/index.html', import.meta.url)),
        'v34-b': fileURLToPath(new URL('./v34-b/index.html', import.meta.url)),
        'v34-c': fileURLToPath(new URL('./v34-c/index.html', import.meta.url)),
        v35: fileURLToPath(new URL('./v35/index.html', import.meta.url)),
        v36: fileURLToPath(new URL('./v36/index.html', import.meta.url)),
        v37: fileURLToPath(new URL('./v37/index.html', import.meta.url)),
        v38: fileURLToPath(new URL('./v38/index.html', import.meta.url)),
        v39: fileURLToPath(new URL('./v39/index.html', import.meta.url)),
        v40: fileURLToPath(new URL('./v40/index.html', import.meta.url)),
        v41: fileURLToPath(new URL('./v41/index.html', import.meta.url)),
        v42: fileURLToPath(new URL('./v42/index.html', import.meta.url)),
        v43: fileURLToPath(new URL('./v43/index.html', import.meta.url)),
      },
    },
  },
})

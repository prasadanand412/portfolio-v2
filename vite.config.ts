import { defineConfig } from 'vite'
import { fileURLToPath, URL } from 'node:url'

// Dev/preview servers stay on localhost with Vite's Host-header check enabled.
// Do not set `host: true` or `allowedHosts: true` here: together they expose the
// dev server to everyone on the local network and to DNS-rebinding attacks from
// any page the browser happens to visit. If you need a tunnel for a demo, add
// the single hostname to `allowedHosts` as an array instead of enabling all.
export default defineConfig({
  plugins: [{
    name: 'portfolio-public-metadata',
    transformIndexHtml(html, context) {
      if (context.filename.replace(/\\/g, '/') !== fileURLToPath(new URL('./index.html', import.meta.url)).replace(/\\/g, '/')) return html
      const siteUrl = process.env.VITE_SITE_URL
      if (!siteUrl) return html.replace('<!-- portfolio-public-metadata -->', '')
      const url = new URL('/', siteUrl).href
      const image = new URL('/og-card.png', siteUrl).href
      const escape = (value: string) => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
      return html.replace('<!-- portfolio-public-metadata -->', [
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
      },
    },
  },
})

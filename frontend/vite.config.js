import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'node:fs'
import path from 'node:path'

const ROUTES = ['/', '/about', '/doctrine', '/leadership', '/ministries', '/projects', '/events', '/news', '/gallery', '/partners', '/contact', '/prayer-request', '/donate', '/sermons', '/impact', '/portal'];

const sitemapPlugin = () => ({
  name: 'ecpr-sitemap',
  closeBundle() {
    const base = (process.env.SITE_URL || 'http://localhost:5173').replace(/\/$/, '');
    const today = new Date().toISOString().slice(0, 10);
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${ROUTES.map((r) => `  <url><loc>${base}${r}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`;
    fs.writeFileSync(path.resolve('dist', 'sitemap.xml'), xml);
  },
});

export default defineConfig({
  plugins: [react(), sitemapPlugin()],
  server: {
    port: 5173,
  },
})

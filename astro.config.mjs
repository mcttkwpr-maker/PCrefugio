// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: process.env.SITE_URL ?? 'https://pcrefugio.pages.dev',
  trailingSlash: 'never',
  integrations: [
    sitemap({
      filter: (page) =>
        !page.endsWith('.json') && !page.endsWith('.txt') && !page.includes('/admin/'),
    }),
  ],
  build: {
    format: 'file',
  },
});

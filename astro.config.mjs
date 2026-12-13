// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://v1centej1menez.github.io', // o https://tudominio.me
  integrations: [sitemap()],
  image: {
    remotePatterns: [{ protocol: 'https' }],
  },
});
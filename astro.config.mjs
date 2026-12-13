// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://v1centej1menez.me', // cámbiala por tu URL real al hostear
  integrations: [sitemap()],
  image: {
    remotePatterns: [{ protocol: 'https' }],
  },
});
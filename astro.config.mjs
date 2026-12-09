import { defineConfig } from 'astro/config';

const site = process.env.ASTRO_SITE || 'https://aserron.github.io';
const base = process.env.ASTRO_BASE || '/';

export default defineConfig({
  output: 'static',
  site,
  base,
  trailingSlash: 'ignore',
});

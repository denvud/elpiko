import { defineConfig } from 'astro/config';
import dates from './scripts/dates.mjs';
import site from './src/data/site.json' with { type: 'json' };

// Открытый для поиска сайт не соберётся, пока заявкам некуда приходить
if (site.openToSearch && !site.formUrl) throw new Error('Заявки никуда не отправляются: укажите formUrl в src/data/site.json, потом открывайте сайт для поиска');

// SITE_URL и OUT_DIR задаёт scripts/preview.mjs для копии на GitHub. Для основного адреса ничего задавать не нужно.
export default defineConfig({
  site: process.env.SITE_URL || site.url,
  outDir: process.env.OUT_DIR || './dist',
  // адреса страниц остаются с .html: mebel.html, obekt-ital.html
  build: { format: 'file', assets: 'assets' },
  trailingSlash: 'never',
  devToolbar: { enabled: false },
  integrations: [dates()],
});

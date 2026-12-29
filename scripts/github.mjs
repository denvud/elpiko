// Копия сайта для просмотра на GitHub Pages: собирается в папку site/
import { build } from 'astro';
process.env.SITE_URL = 'https://denvud.github.io/elpiko/site/';
process.env.OUT_DIR = './site';
await build({});

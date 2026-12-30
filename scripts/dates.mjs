// Даты в sitemap.xml. Дата страницы меняется, только когда меняется её содержание: текст или фотографии.
// Правка оформления, шапки, подвала или формы дату не трогает. Прежние даты лежат в src/data/dates.json
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const store = fileURLToPath(new URL('../src/data/dates.json', import.meta.url));

/** Отпечаток содержания: всё от начала страницы до формы заявки */
export const print = (html) => {
  const start = html.indexOf('<main'), form = html.indexOf('id="zayavka"', start);
  const main = html.slice(start, form > 0 ? form : html.indexOf('</main>', start));
  const photos = [...new Set([...main.matchAll(/img\/([\w-]+?)(?:-\d+)?\.(?:webp|avif|jpg|png)/g)].map((m) => m[1]))].sort();
  const text = main.replace(/<(script|style|svg)\b[\s\S]*?<\/\1>/g, '').replace(/<[^>]*>?/g, ' ').replace(/&nbsp;|&#160;|\s/g, ' ').replace(/ +/g, ' ');
  return createHash('md5').update(text + photos.join()).digest('hex').slice(0, 10);
};

export default () => ({
  name: 'elpiko-dates',
  hooks: {
    'astro:build:done': ({ dir }) => {
      const old = JSON.parse(readFileSync(store, 'utf8')), dates = {};
      const today = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Moscow' });
      const map = new URL('sitemap.xml', dir);
      const xml = readFileSync(map, 'utf8').replace(/<url><loc>([^<]+)<\/loc><\/url>/g, (_, loc) => {
        const file = new URL(loc).pathname.slice(1) || 'index.html', now = print(readFileSync(new URL(file, dir), 'utf8'));
        dates[file] = old[file]?.[1] === now ? old[file] : [today, now];
        return `<url><loc>${loc}</loc><lastmod>${dates[file][0]}</lastmod></url>`;
      });
      writeFileSync(map, xml);
      writeFileSync(store, `{\n${Object.entries(dates).map(([f, d]) => `  ${JSON.stringify(f)}: ${JSON.stringify(d)}`).join(',\n')}\n}\n`);
    },
  },
});

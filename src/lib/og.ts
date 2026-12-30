// Картинка ссылки для Telegram, WhatsApp, ВКонтакте: 1200×630, слева орех с логотипом и названием, справа снимок
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import satori from 'satori';
import sharp from 'sharp';
import sign from '../components/Sign.astro?raw';
import wordmark from '../components/Wordmark.astro?raw';
import { directions, products, projects } from './data';
import { size } from './photo';

const W = 1200, H = 630, PANEL = 540, PHOTO = W - PANEL, TEXT = 446;
const at = (p: string) => join(process.cwd(), p);
const font = (n: string) => readFileSync(at(`src/assets/og/${n}.ttf`));
const fonts = [{ name: 'Oranienbaum', data: font('oranienbaum'), weight: 400 as const }, { name: 'Onest', data: font('onest'), weight: 400 as const }];
const svg = (src: string, color: string) => {
  const [, box, d] = src.match(/viewBox="([^"]+)"[^>]*><path fill-rule="evenodd" d="([^"]+)"/)!;
  return `data:image/svg+xml;base64,${Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}"><path fill="${color}" fill-rule="evenodd" d="${d}"/></svg>`).toString('base64')}`;
};
const CREAM = '#f0e9dc', signSrc = svg(sign, CREAM), wordSrc = svg(wordmark, CREAM);

export interface Card { title: string; note: string; photo: string; position?: string }

const work: Record<string, string> = { mebel: 'мебель', dveri: 'двери', lestnicy: 'лестницы', otdelka: 'отделка' };
/** «мебель, двери и отделка» с заглавной буквы */
const works = (list: string[]) => {
  const s = list.map((w) => work[w]).join(', ').replace(/, ([^,]+)$/, ' и~$1');
  return s[0].toUpperCase() + s.slice(1);
};
// короткое название в кавычках не рвём между строками
const nice = (s: string) => s.replace(/«[^»]{1,12}»/g, (q) => q.replaceAll(' ', '~')).replaceAll('~', '\u00a0').replaceAll('\u2060', '');

/** Страницы, у которых своя картинка. У остальных общая, og/index.jpg. */
export const cards: Record<string, Card> = {
  index: { title: 'Столярная мануфактура', note: 'Мебель и~интерьеры из~массива. Санкт-Петербург', photo: 'hero' },
  obekty: { title: 'Наши проекты', note: 'Квартиры, загородные дома, общественные интерьеры', photo: 'ostrov' },
  uslugi: { title: 'Что мы делаем', note: 'Направления, цены и~сроки', photo: 'komod-f' },
  dizajneram: { title: 'Дизайнерам и~архитекторам', note: 'Столярная часть вашего проекта', photo: 'osobnyak-bib-1', position: '42% 50%' },
  kompaniya: { title: 'О~компании', note: 'Более 20~лет с~деревом', photo: 'ris-2' },
  biznesu: { title: 'Изделия для~бизнеса', note: 'Рестораны, отели, банки, магазины', photo: 'schaste-lavka' },
  kontakty: { title: 'Контакты', note: 'Санкт-Петербург, ул.~Кантемировская,~37', photo: 'lest', position: '78% 50%' },
  ...Object.fromEntries(directions.map((d) => [d.slug, { title: d.title, note: d.priceFrom ? d.price : `Цена ${d.price}`, photo: d.hero.photo, position: d.hero.position }])),
  masterskaya: { title: 'Столярная мастерская', note: '600~м² на~улице Жукова. Приезжайте посмотреть', photo: 'makro' },
  ...Object.fromEntries(products.map((p) => [p.slug, { title: p.title, note: p.priceFrom ? p.price : `Цена ${p.price}`, photo: p.hero.photo, position: p.hero.position }])),
  ...Object.fromEntries(projects.map((p) => [`obekt-${p.slug}`, { title: p.title, note: works(p.works), photo: p.hero.photo, position: p.hero.position }])),
};

const el = (t: string, style: object, children?: unknown, props: object = {}) => ({ type: t, props: { style, children, ...props } }) as any;

/** Самое длинное слово должно поместиться в строку, весь заголовок не выше пяти строк. */
const titleSize = (s: string) => {
  const word = Math.max(...s.split(' ').map((w) => w.length));
  return Math.min(s.length < 22 ? 82 : s.length < 34 ? 66 : 54, Math.floor(TEXT / (word * 0.54)));
};

async function crop(name: string, position = '50% 50%') {
  const { width, height } = size(name), k = Math.max(PHOTO / width, H / height);
  const w = Math.round(width * k), h = Math.round(height * k);
  const [x, y = 50] = position.split(' ').map((v) => (v === 'left' || v === 'top' ? 0 : v === 'right' || v === 'bottom' ? 100 : v === 'center' ? 50 : parseFloat(v)));
  return sharp(at(`public/img/${name}.webp`)).resize(w, h)
    .extract({ left: Math.round(((w - PHOTO) * x) / 100), top: Math.round(((h - H) * y) / 100), width: PHOTO, height: H }).toBuffer();
}

export async function draw(c: Card) {
  const title = nice(c.title).toUpperCase(); // заголовки на сайте прописными, на картинке так же
  const text = await satori(
    el('div', { display: 'flex', flexDirection: 'column', justifyContent: 'space-between', width: TEXT, height: H - 2 * 54, margin: '54px 0 0 56px', color: CREAM }, [
      el('div', { display: 'flex', alignItems: 'center' }, [
        el('img', { width: 60, height: 64.5 }, undefined, { src: signSrc, width: 60, height: 64.5 }),
        el('img', { width: 192, height: 24.5, marginLeft: 20, marginTop: 3 }, undefined, { src: wordSrc, width: 192, height: 24.5 }),
      ]),
      el('div', { display: 'flex', flexDirection: 'column' }, [
        el('div', { fontFamily: 'Oranienbaum', fontSize: titleSize(title), lineHeight: 1.02 }, title),
        el('div', { fontFamily: 'Onest', fontSize: 27, lineHeight: 1.36, marginTop: 24, color: '#ddd2bf' }, nice(c.note)),
      ]),
    ]),
    { width: PANEL, height: H, fonts },
  );
  return sharp({ create: { width: W, height: H, channels: 3, background: '#2e1b11' } })
    .composite([
      { input: at('public/img/zerno.png'), tile: true, top: 0, left: 0 },
      { input: await crop(c.photo, c.position), left: PANEL, top: 0 },
      { input: Buffer.from(text), left: 0, top: 0 },
    ])
    .jpeg({ quality: 84, mozjpeg: true }).toBuffer();
}

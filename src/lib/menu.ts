import { countOf, directions, projects } from './data';
import { nb } from './text';

export interface Item { href: string; name: string; note?: string | number; photo?: string }
export interface Group extends Item { items?: Item[] }

const menuPhoto: Record<string, string> = { interery: 'fusion', mebel: 'komod-f', dveri: 'ris-2', lestnicy: 'lest', otdelka: 'makro' };

export const menu: Group[] = [
  { href: 'obekty.html', name: 'Проекты', items: [
    { href: 'obekty.html', name: 'Все проекты', note: projects.length, photo: 'ital' },
    { href: 'obekty.html?tip=kv', name: 'Квартиры', note: countOf('kv'), photo: 'fusion' },
    { href: 'obekty.html?tip=dom', name: 'Загородные дома', note: countOf('dom'), photo: 'stena' },
    { href: 'obekty.html?tip=zd', name: 'Общественные интерьеры', note: countOf('zd'), photo: 'trezini' },
    { href: 'dizajneram.html#proekty', name: 'Проекты дизайнеров', photo: 'ostrov' },
  ] },
  { href: 'uslugi.html', name: 'Что мы делаем', items: [
    ...directions.map((d) => ({ href: `${d.slug}.html`, name: nb(d.menu), note: nb(d.price), photo: menuPhoto[d.slug] })),
    { href: 'biznesu.html', name: nb('Для~бизнеса'), note: 'рестораны, отели', photo: 'schaste-lavka' },
  ] },
  { href: 'kompaniya.html', name: 'Компания', items: [
    { href: 'kompaniya.html', name: nb('О~компании') },
    { href: 'index.html#masterskaya', name: 'Мастерская' },
    { href: 'kompaniya.html#otzyvy', name: 'Отзывы' },
  ] },
  { href: 'dizajneram.html', name: 'Дизайнерам' },
  { href: 'kontakty.html', name: 'Контакты' },
];
